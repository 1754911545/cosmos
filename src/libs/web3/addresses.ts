//合约地址名称
//合约币地址
export enum addresses {
    //NFT合约地址
    nftAddress = '0x0c1b3Cb5c5916fa53e7a90d4b8D291cA06BfEd2E',

    //跨链桥合约
    ChainConnect = "0xD5623e87466Ec6CcA12A7EB259Ae87B0490F0b72",

    //新 老板合约Wnovai
    wNovai = "0x2Ab2b37CfB556fE54f9d1B91A8dA8066d0fa3226",
    //货币合约
    // wNovai
    Wnovai = '0x4ac2abddf928c3d01a208e880e101a1423db6c73',
    //货币合约
    // nUSDT
    novaichain = '0xE623AED6b4dAf04553B8fEe8daECCF1cfaAece37',
    //btc钱包地址
    btcAddress = '0xd6a3c0b4Db6181cC4E8045CA89AB9Cc3F9F97E3d',

    //swap合约
    UniswapV2Factory = "0xfe85454ec800b8Bb5F462B495036cAc7a89D56CA",
    UniswapV2Router01 = "0xC4025331019A0EB9BF855F59844E34A8eB4EB1CA",
    Multicall = "0xc32F798dB3F25c6251F85C47239a442e6B4FcdFe",

    //水龙头合约
    NovaiFaucet = "0x16BdAD6e3Dbb2f066bd5a5f5744FeB9B2335FB8B",
    //矿工奖励合约
    MinerRewardDistributor = "0x988Ee60ec3De0400D05F7De4707D4fB7a156171a",
  nAI = '0x53788c75206c3BD55b2304d627C1fF89dc58b02C',


}
export enum ChainId {
    NOVAI_MAINNET = 7256,
    BSC_MAINNET = 56,
    MATIC_MAINNET = 137,
    ETH_MAINNET = 1
}
export type chainIdTypes = ChainId.NOVAI_MAINNET | ChainId.BSC_MAINNET | ChainId.MATIC_MAINNET | ChainId.ETH_MAINNET
