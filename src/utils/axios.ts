import  axios  from "axios";
const instance = axios.create({
  // 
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
  (response) => {
    const res = response.data
    return res
  },
  (error) => {
    // 处理 401 Token 过期或无效
    if (error.response?.status === 401) {
      // 清除本地 Token
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
      localStorage.removeItem('userInfo')
      
    }
    return Promise.reject(error)
  }
)
export function get(url:string,params={},config = {}){
    return instance.get(url,{params,...config})
}
export function post(url:string,data={},config = {}){
    return instance.post(url,data,config)
}
const api = {
    get,
    post
}
export default api