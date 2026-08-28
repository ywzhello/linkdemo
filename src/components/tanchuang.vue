<script setup lang="ts">
import { ref,onMounted } from 'vue';
import axios from 'axios'

// 子传父当点击的时候触发closetc事件,通知父组件触发 closetc 事件执行cltc函数改变isshow的值关闭弹窗
const emit = defineEmits(['closetc'])
// 接受父亲传来的数据list是父组件中thinglist这个数组里的每一项、isshow是否显示弹窗
const props = defineProps(['list','isshow'])
// onchange写进 usewebs作用域了,模板不能直接访问,定义一个 changeFn接收usewebs 返回的 onchange 函数让模板调用
let changeFn: any = null

// 重连的定时器id
let reconnectTimer: number | null = null   
// 3秒之后在执行一次 getwss() 
const startReconnect = () => {
    // 如果有定时器，先清除
    if (reconnectTimer) {
    clearTimeout(reconnectTimer)
    reconnectTimer = null 
    }
    reconnectTimer = setTimeout(() => {
        reconnectTimer = null
    getwss()   
  }, 3000)
}


// axios请求用来拼接wss地址的ip和port
const getwss = async()=>{
    try{
    const res = await axios.get('https://cn-dispa.coolkit.cn/dispatch/app')
    // console.log(res)
    // 直接把domain, port 解构出来用
    const { domain, port } = res.data;
    // console.log(domain, port)
    // 调用ws函数同时把retun出来的onchange点击事件函数赋值给changeFn
    changeFn = usewebs(domain, port)

    } catch(error){
        // 如果获取拼接地址这步直接失败了,拿在调用一下重连函数开启定时器继续getwss()
            startReconnect() 
    }
}

// websocket
const usewebs = (domain:string, port:number) => {

    const ws = new WebSocket(`wss://${domain}:${port}/api/wss`)
    //  心跳检测定时器
    let timer:number | null = null
    const hearttime = ()=>{
        // 如果有定时器先清除定时器
        if (timer) clearInterval(timer);
        timer = setInterval(() => {
        //ws.send发送心跳信息
            ws.send(JSON.stringify({ action: 'ping' }))
        },10000)
    }
// list.switches是父组件thinglist里的一项,它是一个数组对象,里面存了两个数据switch用来改变通道的状态,outlet是通道号 
// 在模板里使用v-for遍历了这个数组传出来的参数就是outlet通道号,switc就是switch
 const onchange = (outlet: number, switc: string) => {
    // 三元运算修改switch的值,并保存到新数据
   const newswitc =switc === 'on' ? 'off' : 'on'

    // 修改本地按钮状态：list.switchs里的switch,用find寻找和传进来的outlet号同样的那个对象,并保存到a里面 修改它的.switch状态
    const a = props.list.switches.find((s: { switch: string; outlet: number }) => s.outlet === outlet)
    // a是数组list.switches的每一项
    // console.log(a) a:{outlet: 3, switch: 'off'}
    if (a) {
    // 改成新值
      a.switch = newswitc
    }

    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')
// 向服务器发送请求，修改服务器里面设备的switch值
    ws.send(JSON.stringify({
      action: 'update',
      deviceid: props.list.id,
      apikey: userInfo.apikey,
      params: {
        switches: [
            { 
                outlet, 
                switch: newswitc 
            }
        ]
      },
      sequence: Date.now().toString()
    }))
  }

    // 启动websocket链接
      ws.onopen = () => {
        console.log('连接成功')
    // 从 localStorage 拿登录凭证
    const at = localStorage.getItem('accessToken')
    const userInfo = JSON.parse(localStorage.getItem('userInfo')|| '{}' )
    // 发送请求链接的参数
    ws.send(JSON.stringify({
        action:'userOnline',
        at:at,
        apikey: userInfo.apikey,
        appid: import.meta.env.VITE_EWELINK_APP_ID,
        nonce: Math.random().toString(36).substring(2, 10), 
        userAgent: 'app',
      sequence: Date.now().toString(),       
      version: 8
    }))
    // 调用心跳机制的定时器，发送心跳信息
    hearttime()
    // console.log('握手')
}
// 当设备状态变化，服务器主动传数据到客户端
  ws.onmessage = (event) => {
    // 把服务器发来的json转换成对象
const data = JSON.parse(event.data)
    // console.log(data)
    //设备发生变化的时候服务器传回来的对象有deviceid和params属性
if (data.deviceid && data.params) {
    // 把服务器传来的改变状态的设备的id和本地对象里存的数据的id比对
    // 相同的那个修改它本地的switch值,
    if (props.list.id === data.deviceid) {
      props.list.switches =data.params.switches
    }
  } 
  }
//   当websocket断开时
ws.onclose = () => {
    console.log('断开')
    // 清除心跳计时器
    clearInterval(timer as number);
    timer = null
    // 启动重连
    startReconnect()
  }
//   把设备控制按钮的点击事件返回出去
 return onchange
}
// 组件挂载后调用getwss()函数
onMounted(()=>{
    getwss()
})
// 控制详细信息渲染
const details = ref<boolean | undefined>(true)
const  ondetails = ()=>{
    details.value = !details.value
}
</script> 
<template>
    <Teleport to="body">
        <Transition name="Animation">
            <div v-if="isshow">
             <div class="tc">
                    <div class="tc-card" v-if="details">
                        <div class="tc-head">
                            <button class="deta" @click="ondetails">
                                查看详情
                            </button>
                            <div class="tc-font">{{ list.name }}</div>
                            <div class="tc-close iconfont icon-guanbi" @click="emit('closetc')" ></div>
                        </div>
                        <div  class="tc-allbtn" v-if="list.online === true">
                            <div class="tc-btn"  v-for="(value,index) in list.switches" :key="value.outlet" >
                                <div class="tc-btn-1"  :class="{ 'btn-on':value.switch === 'on' }" @click="changeFn(value.outlet,value.switch)"></div>
                            </div>
                        </div>
                        <div v-else class="nofind">
                        <div>-------当前设备离线--------</div>
                        </div>
                    </div> 
                    <div v-else class="tc-card-details">
                        <div class="tc-head">
                            <button class="deta" @click="ondetails">
                                返回
                            </button>
                            <div class="tc-font">{{ list.name }}</div>
                            <div class="tc-close iconfont icon-guanbi" @click="emit('closetc')"></div>
                        </div>
                        <div class="detail">
                            <div class="detail-font">MAC地址 :{{ list.staMac }}</div>
                            <div class="detail-font">生产厂商：{{ list.brandName }}</div>
                            <div class="detail-font">名称：{{ list.ui }}</div>
                        </div>
                    </div>
                </div>
            </div>
        </Transition>
    </Teleport>
</template>
<style scoped>
.Animation-enter-active,
.Animation-leave-active {
  transition: all 0.3s ease; 
}
.Animation-enter-from,
.Animation-leave-to {
  opacity: 0;

}
.tc{
     will-change: backdrop-filter, opacity;
    height: 100vh;
    width: 100vw;
    background-color:rgba(255, 255, 255, 0.8);

    position: fixed;
    top: 0%;
    left: 0%;
    display: flex;
    align-items: center;

}
.tc-card{
    height: 750px;
    width: 550px;
    background-color: white;
    margin: 0 auto;
    border-radius: 30px;
    box-shadow: 1px 2px 15px 10px rgba(0,0,0,0.1);
   
}
.tc-head{
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100px;
}
.deta{
    height: 50px;
    width: 100px;
    border-radius: 20px;
    border: solid 1px aqua;
     box-shadow: inset 1px 2px 10px  rgba(0,0,0,0.1);
    background-color: #fff;
}
.tc-font{
    font-size:20px;
    text-align: center;
    width: 300px;
    line-height: 100px;
    border-bottom: solid 1px aqua;
}
.tc-close{
    height: 50px;
    line-height:50px;
    text-align: center;
    width: 100px;
    font-size:30px;
    cursor: pointer; 
    padding-left: 10px;
}
.tc-allbtn{
    display: flex;
    justify-content: space-around;
}
.tc-btn{
    height: 200px;
    width: 100px;
    padding: 10px;
    margin-top: 200px;
    border-radius: 50px;
    box-shadow: inset 1px 2px 15px 10px rgba(0,0,0,0.1);
}
.tc-btn-1{
    height: 90px;
    width: 80px;
    /* background-color: gray; */
    border-radius: 60px;
    box-shadow: inset 1px 2px 10px 5px rgba(14, 67, 102, 0.1);
cursor: pointer; 
    animation-name: btnoff;
    animation-duration: 1s;
     animation-fill-mode: forwards;
}
@keyframes btnoff {
    0%{
 transform: translateY(10px); 
    }
    20%{
        transform: translateY(0px); 
        background-color:  #47a0f396;
    }
  70%{
        transform: translateY(90px); 
    }
    100%{
        transform: translateY(80px);
        background-color:  gray;
    }
}
.btn-on{
     height: 90px;
    width: 80px;
    /* background-color:gray; */
    border-radius: 60px;
    box-shadow: inset 1px 2px 10px 5px rgba(14, 67, 102, 0.1);
    animation-name: btnon;
    animation-duration: 1s;
    transition:0.5s ;
    animation-fill-mode: forwards;
}
@keyframes btnon {
    0%{
         transform: translateY(80px); 
    }
    20%{
        transform: translateY(90px); 
        background-color:  gray;
    }
    70%{
        transform: translateY(0px); 
    }
    100%{
        transform: translateY(10px);
        background-color:  #47a0f396;
    }
}

.nofind{
    height: 650px;
    width: 550px;
    text-align: center;
    font-size: 30px;
    color: gray;
    line-height: 650px;
}
.tc-card-details{
    height: 750px;
    width: 550px;
    background-color: white;
    margin: 0 auto;
    border-radius: 30px;
    box-shadow: 1px 2px 15px 10px rgba(0,0,0,0.1);
}
.detail{
    height: 400px;
    width: 300px;
    margin: 0 auto;
    margin-top: 100px;
    text-align: center;
}
.detail-font{
    margin-top: 30px;
}
</style>