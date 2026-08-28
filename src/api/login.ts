import axios from 'axios'
import { createLoginSign, type LoginBody } from '@/utils/sign'

interface LoginData {
  at: string
  rt: string
  region: string
  user: {
    apikey: string
    nickname?: string
  }
}

interface ApiResponse<T> {
  error: number
  msg: string
  data: T
}
// 封装登录函数给loginview.vue用
export async function login(body: LoginBody) {
  // 从环境变量拿取appId，appSecret
  const appId = import.meta.env.VITE_APPID
  const appSecret = import.meta.env.VITE_APPSECRET
  // 用appSecret把得到的body就是手机号国家号密码进行加密，返回一个字符串
  const sign = createLoginSign(body, appSecret)
  // 把登录对象转换为字符串
  const bodyText = JSON.stringify(body)

  const response = await axios.post<ApiResponse<LoginData>>(
    // 请求地址
    '/api/v2/user/login',
    // 请求参数
    bodyText,
    {
      // 请求头
      headers: {
        'X-CK-Appid': appId,
        Authorization: `Sign ${sign}`,
        'Content-Type': 'application/json',
      },
    },
  )
  return response.data
}