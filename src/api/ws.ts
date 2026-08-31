import axios from 'axios'
import type { ThingItem } from '@/api/homethinglist'
import { useThinglistStore } from '@/stores/thinglist'

type Switches = ThingItem['switches']


let ws: WebSocket | null = null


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
export const getwss = async () => {
  try {
    const res = await axios.get('https://cn-dispa.coolkit.cn/dispatch/app')
    // console.log(res)
    // 直接把domain, port 解构出来用
    const { domain, port } = res.data;
    // console.log(domain, port)
    // 调用ws函数同时把retun出来的onchange点击事件函数赋值给changeFn
    usewebs(domain, port)

  } catch (error) {
    // 如果获取拼接地址这步直接失败了,拿在调用一下重连函数开启定时器继续getwss()
    startReconnect()
  }
}

// websocket
const usewebs = (domain: string, port: number) => {

  const socket = new WebSocket(`wss://${domain}:${port}/api/ws`)
  ws = socket
  //  心跳检测定时器
  let timer: number | null = null
  const hearttime = () => {
    // 如果有定时器先清除定时器
    if (timer) clearInterval(timer);
    timer = setInterval(() => {
      //ws.send发送心跳信息
      socket.send(JSON.stringify({ action: 'ping' }))
    }, 10000)
  }


  // 启动websocket链接
  socket.onopen = () => {
    console.log('连接成功')
    // 从 localStorage 拿登录凭证
    const at = localStorage.getItem('accessToken')
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')
    // 发送请求链接的参数
    socket.send(JSON.stringify({
      action: 'userOnline',
      at: at,
      apikey: userInfo.apikey,
      appid: import.meta.env.VITE_APPID,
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
  socket.onmessage = (event) => {
    // 把服务器发来的json转换成对象
    const data = JSON.parse(event.data)

    if (typeof data.error === 'number' && data.error !== 0
    ) {
      if (data.error === 504) {
        alert('设备没有回应')
      } else if (data.error === 401 || data.error === 402) {
        alert('登录状态已经失效，请重新登录')

        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
        localStorage.removeItem('userInfo')

        window.location.replace('/')
      }

      return
    }


    //设备发生变化的时候服务器传回来的对象有deviceid和params属性
    if (data.deviceid && Array.isArray(data.params?.switches)) {
      const thinglistStore = useThinglistStore()
      thinglistStore.updateDeviceSwitches(data.deviceid, data.params.switches)
    }
  }
  //   当websocket断开时
  socket.onclose = () => {
    console.log('断开')
    // 清除心跳计时器
    clearInterval(timer as number);
    timer = null
    ws = null
    // 启动重连
    startReconnect()

  }

}


export const sendSwitch = (deviceid: string, switches: Switches,) => {
  const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')
  ws?.send(JSON.stringify({
    action: 'update',
    deviceid,
    apikey: userInfo.apikey,
    userAgent: 'app',
    sequence: Date.now().toString(),
    params: {
      switches,
    },
  }))

  return
}