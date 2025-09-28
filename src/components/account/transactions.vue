<script lang="ts" setup>
import { computed, ref } from '@vue/reactivity';
import { onMounted, watch } from 'vue';
import {
  useBlockchain,
  useFormatter,
  useStakingStore,
  useTxDialog,
} from '@/stores';
import { getAmount, getToUpperCase } from "@/libs/web3/index"
import { get, toCosmosAddress, toETHAddress } from '@/libs';
import PaginationBar from "@/components/PaginationBar.vue"
import CopyItem from '@/components/CopyItem.vue';
import type {
  TxResponse
} from '@/types';
import {
  isAddress
} from 'ethers';
const props = defineProps(['address', 'chain', 'parseErc20Data', 'limit','to']);
interface TxResponseErc extends TxResponse {
  showErc20?: boolean;
}

const format = useFormatter();
const blockchain = useBlockchain();
const recentReceived = ref([] as TxResponseErc[]);
const recentReceivedLoding = ref(false as Boolean)
const txsRecentReceived = ref(true);
const total = ref('' as any)
const limit = ref(20)
const page = ref(1)


watch(
  () => props.address,
  async (newAccount: any) => {


    recentReceived.value = [] as TxResponseErc[]
    if (newAccount) {
      getPageList();

    }
  },
  {
    immediate: true
  }
);
const getRecentReceived = computed(() => {
  //return recentReceived.value
  let list = recentReceived.value
  if(props.to){
    list = list.filter(item => getForm(item) != getToUpperCase(props.address))
  }
  if (!txsRecentReceived.value || page.value != 1) return list
  return list.slice(0, 10)
})

// const getRecentReceivedErc = computed(() => {
//   //return recentReceived.value
//   let list = recentReceived.value.filter(item => item.value?.showErc20)
//   if (!txsRecentReceived.value || page.value != 1 ) return list
//   return list.slice(0, 10)
// })

function callback(pageNum: number) {
  recentReceivedLoding.value = false
  page.value = pageNum
  getPageList()
}

//获取分页数据
function getPageList() {
  let address = props.address
  recentReceived.value = []
  if (isAddress(address)) {
    address = toCosmosAddress(address);
  }
  let receivedQuery = ''
  if(props.to){
    receivedQuery = `?limit=${limit.value}&page=${page.value}&events=coin_received.receiver='${address}'&order_by=2`
  }else{
    receivedQuery = `?limit=${props.limit}&page=${page.value}&events=message.sender='${address}'&order_by=2`
  }
  blockchain.rpc.getTxs(receivedQuery, {}).then((x) => {
    console.log(x, 'xx')
    total.value = x.total
    recentReceived.value = x.tx_responses;
    //recentReceived.value = [] as TxResponse[]
    recentReceived.value.forEach(async (item: TxResponse, index) => {
      props.parseErc20Data(item).then((res: any) => {
        recentReceived.value[index] = {
          ...item,
          value: res
        }
      })
      //return 
    })

    // blockchain.rpc.getTxs(receivedQuerys, {}).then((x) => {
    // console.log(x,'xx')
    // // total.value = x.total
    // // recentReceived.value = x.tx_responses;
    // // //recentReceived.value = [] as TxResponse[]
    // // recentReceived.value.forEach(async (item: TxResponse, index) => {
    // //   parseErc20Data(item).then(res => {
    // //     recentReceived.value[index] = {
    // //       ...item,
    // //       value: res
    // //     }
    // //   })
    //   //return 
    // })
  }).finally(() => {
    recentReceivedLoding.value = true
  });
}

const getForm = function (tx: TxResponse) {
  if (tx && tx.raw_log) {
    let attributes: { attributes: any[] } = { attributes: [] };
    try {
      let raw_log: [any] = JSON.parse(tx.raw_log)[0].events;
      attributes = raw_log.find((item) => {
        return item.type === 'message';
      });
    } catch (error) { }
    if (attributes && attributes.attributes.length) {
      let sender = attributes.attributes.find((item) => {
        return item.key === 'sender' && item.value.indexOf('novaichain') === -1;
      })?.value;
      return getToUpperCase(sender);
    }
    return '';
  }
  return '';
}
</script>
<template>
  <div>
    <div class="overflow-x-auto">
      <table class="table w-full text-sm">
        <thead>
          <tr>
            <th >{{ $t('account.height') }}</th>
            <th class="py-3">{{ $t('account.hash') }}</th>
            <!-- <th class="py-3">{{ $t('account.amount') }}</th> -->
            <th class="py-3">{{ $t('account.from') }}</th>
            <th class="py-3">{{ $t('account.to') }}</th>
            <th class="font-[400]">{{ $t('tx.Value') }}</th>
            <th class="font-[400]">{{ $t('tx.Token') }}</th>
            <th class="font-[400]">{{ $t('block.fees') }}</th>
            <th class="py-3">{{ $t('account.time') }}</th>
          </tr>
        </thead>
        <tbody class="text-sm">
          <tr v-if="getRecentReceived.length === 0">
            <td colspan="10">
              <div class="text-center">
                {{ recentReceivedLoding ? $t('account.no_transactions') : $t('account.loading') }}
              </div>
            </td>
          </tr>
          <template v-for="(v, index) in getRecentReceived" :key="index">
            <tr 
         >
            <td class="text-sm py-3">
              <RouterLink :to="`/${chain}/block/${v.height}`" class="text-[#4352D4] dark:invert">{{ v.height }}
              </RouterLink>
            </td>
            <td class="truncate py-3" style="max-width: 200px">
              <RouterLink :to="`/${chain}/tx/${v.tx.body.messages?.[0]?.hash}`" class="text-[#4352D4] dark:invert">
                {{ v.tx.body.messages?.[0]?.hash }}
              </RouterLink>
            </td>

            <!-- <td class="flex items-center py-3">
                <div class="mr-2">
                  {{ getAmount(v.tx) }}
                </div>
                <Icon
                  v-if="v.code === 0"
                  icon="mdi-check"
                  class="text-success text-lg"
                />
                <Icon v-else icon="mdi-multiply" class="text-error text-lg" />
              </td> -->
            <td class=" py-3" style="max-width: 200px">


              <CopyItem :value="getForm(v)">
                <template v-if="getForm(v) != getToUpperCase(address)">
                  <RouterLink v-if="v.tx.body.messages?.[0]?.data?.to" :to="`/${chain}/account/${getForm(v)}`"
                    class="text-[#4352D4] dark:invert">
                    {{ getForm(v) }}
                  </RouterLink>


                </template>
                <template v-else>{{ getForm(v) }}</template>
              </CopyItem>
            </td>
            <td class=" py-3" style="max-width: 200px">
              <!-- {{v.value.showErc20}}
                {{v.value.to}} -->
              <template v-if="v.value">
                <CopyItem :value="v.value.ercto" v-if="v.value && v.value.ercto && v.value.showErc20">
                  <RouterLink v-if="getToUpperCase(v.value.ercto) != getToUpperCase(address)"
                    :to="`/${chain}/account/${v.value.ercto}`" class="text-[#4352D4] dark:invert">
                    {{ v.value.ercto }}
                  </RouterLink>

                  <template v-else>{{ v.value.ercto }}</template>
                </CopyItem>
                <CopyItem :value="v.value.address" v-else-if="v.value && v.value.address">
                  <RouterLink v-if="getToUpperCase(v.value.address) != getToUpperCase(address)"
                    :to="`/${chain}/account/${v.value.address}`" class="text-[#4352D4] dark:invert">
                    {{ v.value.address }}
                  </RouterLink>

                  <template v-else>{{ v.value.address }}</template>
                </CopyItem>
                <CopyItem :value="v.tx.body.messages?.[0]?.data?.to" v-else-if="v.tx.body.messages?.[0]?.data?.to">
                  <RouterLink v-if="getToUpperCase(v.tx.body.messages?.[0]?.data?.to) != getToUpperCase(address)"
                    :to="`/${chain}/account/${v.tx.body.messages?.[0]?.data?.to}`" class="text-[#4352D4] dark:invert">
                    {{ v.tx.body.messages?.[0]?.data?.to }}
                  </RouterLink>

                  <template v-else>{{ v.tx.body.messages?.[0]?.data?.to }}</template>
                </CopyItem>
                <span v-else>
                  <!-- {{ getRawLog(v)?`new contract(${getRawLog(v)})`:"" }} -->
                  new contract
                </span>
              </template>

            </td>
            <td class="truncate" style="max-width: 200px">

              <template
                v-if="!v.value?.methodName || v.value.methodName == 'transferFrom' || v.value.methodName == 'transfer'">
                <template v-if="v.value && (v.value.to || v.value.form)">
                  {{ v.value.automation ? v.value.to : v.value.value ? v.value.value :
                    getAmount(v.value.objValue.value)
                  }}<br />
                  <span>
                    {{ v.value.form }}
                  </span>
                </template>
                <span v-else-if="v.value">
                  <!-- {{ getToAddress(v) }}
                    {{ v.value.value ? v.value.value : getAmount(v.value.objValue.value) }} -->
                  <template v-if="v.value.value">{{ v.value.value }}</template>

                  <template v-else>
                    {{ v.value.objValue.value == 0 && Number(v.gas_used) > 40000 ? $t("account.ContractCall") :
                      getAmount(v.value.objValue.value) }}
                  </template>
                </span>
              </template>
              <template v-else>
                {{ v.value.methodName }}
              </template>
            </td>
            <!--  -->
            <td class="truncate ">
              <template v-if="v.value && (v.value.to || v.value.form)">
                <RouterLink class="text-[#4352D4]" v-if="v.value.automation"
                  :to="`/${chain}/token/${v.value.toAddress}`">
                  {{ v.value.nameTo }}
                </RouterLink>
                <span v-else>NOVAI</span>
                <br />
                <RouterLink v-if="v.value.nameForm != 'NOVAI'" class="text-[#4352D4]"
                  :to="`/${chain}/token/${v.value.formAddress}`">
                  {{ v.value.nameForm }}
                </RouterLink>
                <span v-else>{{ v.value.nameForm }}</span>
              </template>
              <RouterLink class="text-[#4352D4]" v-else-if="v.value && v.value.name"
                :to="`/${chain}/token/${v.value.objValue.to}`">
                {{
                  v.value.name
                }}</RouterLink>
              <span v-else-if="v.value && !v.value.name && !v.value.to">
                {{ !v.value.name && !v.value.to ? " NOVAI" : "" }}
              </span>

            </td>

            <td>{{ format.formatTokens(v.tx.auth_info.fee?.amount) }}</td>

            <td class="py-3" style="min-width: 200px">{{ format.toLocaleDate(v.timestamp) }} <span class=" text-xs">({{
              format.toDay(v.timestamp, 'from') }})</span> </td>
          </tr>
          </template>
          
        </tbody>
      </table>
    </div>


    <PaginationBar v-if="!txsRecentReceived" :total="total" :limit="limit" :callback="callback"></PaginationBar>
    <div class="flex justify-center pt-[10px]" v-if="recentReceived.length > 10 && page === 1">
      <div @click="txsRecentReceived = !txsRecentReceived" class="cursor-pointer">
        {{ txsRecentReceived ? $t("account.Expand") : $t("account.Collapse") }}
      </div>
    </div>
  </div>
</template>