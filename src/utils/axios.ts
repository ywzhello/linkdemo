import axios from "axios";
// 创建axios实例
const instance = axios.create({
  // 给所有请求加上api前缀
  baseURL: '/api',
  timeout: 15000,
})
// 请求拦截器
instance.interceptors.request.use(
  (config) => {
    // 发请求前从localStorage获取 token
    const token = localStorage.getItem('accessToken')
    const appId = import.meta.env.VITE_APPID
    // 如果有token在加到请求头
    if (token) {

      config.headers.Authorization = `Bearer ${token}`
    }
    // 如果有appid在加到请求头
    if (appId) {
      config.headers['X-CK-Appid'] = appId
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器
instance.interceptors.response.use(
  // 成功拦截器  处理请求成功抵达服务器但服务器返回了错误码
  (response) => {
    const res = response.data
    // 如果返回err不是0，说明请求错误
    if (typeof res?.error === 'number' && res.error !== 0) {
      // Token 无效或者过期
      if (res.error === 401 || res.error === 402) {
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
        localStorage.removeItem('userInfo')
      }

      // 服务器有错误说明就显示 msg，
      // 没有说明就显示具体错误码
      const message = res.msg || `请求失败，错误码：${res.error}`

      return Promise.reject(new Error(message))
    }

    // error =0正常返回数据
    return res

  },
  // 错误拦截器处理请求压根没成功：网络超时 服务器崩溃
  (error) => {
    // 处理 401 402
    if (error.response?.status === 401 || error.response?.status === 402) {
      // 清除本地 Token
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
      localStorage.removeItem('userInfo')
    }
    return Promise.reject(error)
  }
)
export function get(url: string, params = {}, config = {}) {
  return instance.get(url, { params, ...config })
}
export function post(url: string, data = {}, config = {}) {
  return instance.post(url, data, config)
}
const api = {
  get,
  post
}
export default api