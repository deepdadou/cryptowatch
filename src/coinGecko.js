const COINGECKO_API = process.env.COINGECKO_API_URL || 'https://api.coingecko.com/api/v3';

// Map common symbols to CoinGecko IDs
const COIN_ID_MAP = {
  BTC: 'bitcoin',
  ETH: 'ethereum',
  BNB: 'binancecoin',
  SOL: 'solana',
  XRP: 'ripple',
  ADA: 'cardano',
  DOGE: 'dogecoin',
  DOT: 'polkadot',
  MATIC: 'matic-network',
  LINK: 'chainlink',
  AVAX: 'avalanche-2',
  SHIB: 'shiba-inu',
  LTC: 'litecoin',
  UNI: 'uniswap',
  ATOM: 'cosmos',
  XLM: 'stellar',
  ETC: 'ethereum-classic',
  FIL: 'filecoin',
  APT: 'aptos',
  ARB: 'arbitrum',
  OP: 'optimism',
  PEPE: 'pepe',
  WIF: 'dogwifcoin',
  SUI: 'sui',
  INJ: 'injective-protocol',
  TIA: 'celestia',
  SEI: 'sei-network',
  STX: 'blockstack',
  AAVE: 'aave',
  MKR: 'maker',
  CRV: 'curve-dao-token',
  LDO: 'lido-dao',
  RUNE: 'thorchain',
  THETA: 'theta-token',
  ALGO: 'algorand',
  VET: 'vechain',
  ICP: 'internet-computer',
  NEAR: 'near',
  KAS: 'kaspa',
  BCH: 'bitcoin-cash',
  QNT: 'quant-network',
  MNT: 'mantle',
  IMX: 'immutable-x',
  RENDER: 'render-token',
  GRT: 'the-graph',
  SAND: 'the-sandbox',
  MANA: 'decentraland',
  AXS: 'axie-infinity',
  FTM: 'fantom',
  CAKE: 'pancakeswap-token',
  GALA: 'gala',
  ENJ: 'enjincoin',
  CHZ: 'chiliz',
  ZIL: 'zilliqa',
  BAND: 'band-protocol',
  KAVA: 'kava',
  COMP: 'compound-governance-token',
  SNX: 'havven',
  YFI: 'yearn-finance',
  SUSHI: 'sushi',
  ONE: 'harmony',
  FLOW: 'flow',
  EGLD: 'elrond-erd-2',
  ZEC: 'zcash',
  DASH: 'dash',
  WAVES: 'waves',
  XTZ: 'tezos',
  EOS: 'eos',
  IOTA: 'iota',
  BSV: 'bitcoin-cash-sv',
  NEO: 'neo',
  GAS: 'gas',
  LUNA: 'terra-luna-2',
  USTC: 'terrausd',
  CRO: 'crypto-com-coin',
  FTT: 'ftx-token',
};

function getCoinId(symbol) {
  const upper = symbol.toUpperCase();
  return COIN_ID_MAP[upper] || symbol.toLowerCase();
}

async function fetchWithRetry(url, retries = 3, delay = 1000) {
  for (let i = 0; i < retries; i++) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);
      
      const response = await fetch(url, { 
        signal: controller.signal,
        headers: { 'Accept': 'application/json' }
      });
      clearTimeout(timeout);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      return response;
    } catch (error) {
      if (i === retries - 1) throw error;
      await new Promise(r => setTimeout(r, delay * (i + 1)));
    }
  }
}

async function getPrice(coin) {
  const id = getCoinId(coin);
  const url = `${COINGECKO_API}/simple/price?ids=${id}&vs_currencies=usd`;
  
  try {
    const response = await fetchWithRetry(url);
    const data = await response.json();
    const price = data[id]?.usd;
    if (price === undefined) {
      throw new Error(`未找到币种: ${coin}`);
    }
    return { coin: coin.toUpperCase(), price, id };
  } catch (error) {
    const msg = error.message.includes('abort') 
      ? '请求超时，请检查网络连接' 
      : error.message;
    throw new Error(`获取 ${coin} 价格失败: ${msg}`);
  }
}

async function getPrices(coins) {
  const ids = coins.map(c => getCoinId(c)).join(',');
  const url = `${COINGECKO_API}/simple/price?ids=${ids}&vs_currencies=usd`;
  
  try {
    const response = await fetchWithRetry(url);
    const data = await response.json();
    const result = {};
    for (const coin of coins) {
      const id = getCoinId(coin);
      const price = data[id]?.usd;
      if (price !== undefined) {
        result[coin.toUpperCase()] = price;
      }
    }
    return result;
  } catch (error) {
    const msg = error.message.includes('abort') 
      ? '请求超时' 
      : error.message;
    throw new Error(`批量获取价格失败: ${msg}`);
  }
}

module.exports = { getPrice, getPrices };
