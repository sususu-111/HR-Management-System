import axios from 'axios'
import store from '@/store' // store文件夹下的index中存有便捷访问数据的方法
// 创建一个新的axios实例
const service = axios.create({
  baseURL: '/api', // 基础地址
  timeout: 5000 // 超时时间
})

service.interceptors.request.use((config) => {
  // 注入token
  // 1.token存在的情况
  if (store.getters.token) {
    config.headers.Authorization = `Bearer ${store.getters.token}`
  }
  return config
}, (error) => {
  // 失败时执行promise
  return Promise.reject(error)
})

export default service
