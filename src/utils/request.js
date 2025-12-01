import axios from 'axios'
import store from '@/store' // store文件夹下的index中存有便捷访问数据的方法
import { Message } from 'element-ui'

// 创建一个新的axios实例
const service = axios.create({
  baseURL: process.env.VUE_APP_BASE_API, // 基础地址
  timeout: 5000 // 超时时间
})

// 请求拦截器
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

// 响应拦截器
service.interceptors.response.use((response) => {
  // 此处的axios默认包裹了data
  const { data, message, success } = response.data
  // 成功时返回数据
  if (success) {
    return data
  } else {
    // 失败时返回提示错误信息
    Message({ type: 'error', message }) // 利用element-ui组件返回提示错误信息
    return Promise.reject(new Error(message))
  }
}, (error) => {
  // error.message
  Message({ type: 'error', message: error.message }) // 利用element-ui组件返回提示错误信息
  return Promise.reject(error)
})
export default service
