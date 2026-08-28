<script setup lang="ts">
import { ref,onMounted } from 'vue';
import api from '@/utils/axios'
import tanchuang from './tanchuang.vue';

// 接口,限制thinglist
interface ThingItem {
  name: string
  logo:string
  id:string
  start:string
  switches:Array<{ switch: string; outlet: number }> 
   itemType: number
   online:boolean
   staMac:string
   brandName:string
   ui:string
}
// 定义一个数组存网络请求拿到的数据
const thinglist = ref<ThingItem[]>([])
// 发get请求
const fetchthings = async()=>{
    // 请求接口把返回的对象存入 res
    const res = await api.get('/v2/device/thing',{num:20} as any)
    console.log(res)
    // 把返回的数据存入thinglist
    thinglist.value = (res.data.thingList).map((item:any)=>({
        name:item.itemData.name,
        logo:item.itemData.brandLogo,
        id:item.itemData.deviceid,
        itemType: item.itemType,
        switches: item.itemData.params.switches??[],
        online:item.itemData.online,
        staMac:item.itemData.extra.staMac,
        ui:item.itemData.extra.ui,
        brandName:item.itemData.brandName,
    }))
    // console.log(thinglist)
}
// 执行网络请求函数
onMounted(async()=>{
    await fetchthings()
    // await fetchthinglist()
})

// isshow控制弹窗的v-if
const isshow = ref(false)
// 存放网络请求拿到的数据给弹窗 list是thinglist这个数组里的每一项
const list = ref<ThingItem | null>()
// 设备控制按钮的点击事件,item是数组thinglist的每一项
const ctrltc = (item:ThingItem)=>{
// 点击时先把数组thinglist的每一项存到list里面
    list.value = item
    // 然后改变isshow为true时打开弹窗
    isshow.value = true
    // console.log(isshow)
}
// 自定义事件closetc,由弹窗组件传回来,点击关闭按钮的时候触发自定义事件,自定义事件closetc触发时执行cltc函数,改变isshow的值
const cltc = ()=>{
    // isshow变为false关闭弹窗
    isshow.value=false
}

</script>
<template>
    <div class="home">
        <h1>我的家</h1>
 
    </div>
<div class="Unassign" v-if = 'thinglist.length > 0'>
    <div class="Unassign-thing" v-for="(item,index) in thinglist" :key="index" @click="ctrltc(item)">
        <img  :src=item.logo alt="" class="Unassign-thing-img">
        <div class="Unassign-thing-name">
            <div >{{ item.name }}</div>    
        </div>
        <div class="Unassign-thing-Statustrue" v-if="item.online === true">在线</div>
        <div v-else class="Unassign-thing-Statusflase">离线</div>
    </div>
</div>
<div v-else>
<div class="livingroom">
    <h2>
        未分配
    </h2>
    <div class="livingroom-thing">
        暂无设备
    </div>
</div>

</div>
<!-- 把isshow和list传给弹窗，emit自定义事件当儿子那边触发点击事件，父亲这边触发 closetc 事件执行cltc函数-->
<tanchuang :isshow=isshow :list=list @closetc = 'cltc' />

<div class="livingroom">
    <h2>
        客厅
    </h2>
    <div class="livingroom-thing">
        暂无设备
    </div>
</div>
<div class="livingroom">
    <h2>
        卧室
    </h2>
    <div class="livingroom-thing">
        暂无设备
    </div>
</div>
<div class="livingroom">
    <h2>
        其他
    </h2>
    <div class="livingroom-thing">
        暂无设备
    </div>
</div>
</template>
<style scoped>
.home{
    height: 200px;
    overflow: hidden;
}
h1{
    margin-top: 150px;
}
.Unassign{
    padding: 10px;
    height: 300px;
    gap: 20px;
    display: flex;
    align-items: center;

}
.Unassign-thing{
    width: 200px;
    height: 200px;
    background-color: #fff;
    border-radius: 20px;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
    padding: 20px;
    transition: 0.5s;
    cursor: pointer; 
}
.Unassign-thing:hover{
     transform: scale(0.9);
}
.Unassign-thing-img{
    width: 100px;
}
.Unassign-thing-name{
    height: 30px;
    margin-top: 40px;
}
.livingroom{
    margin-top: 40px;
}
.livingroom-thing{
    height: 130px;
    background-color: rgb(250, 250, 250);
    font-size: 22px;
    color: #b1afaf;
    text-align: center;
    line-height: 130px;
    margin-top: 20px;
}
.Unassign-thing-Statustrue{
    height: 25px;
    width: 50px;
    margin-left: 100px;

    color: rgb(11, 216, 11);
}
.Unassign-thing-Statusflase{
    height: 25px;
    width: 50px;
    margin-left: 100px;

    color: gray;
}
</style>