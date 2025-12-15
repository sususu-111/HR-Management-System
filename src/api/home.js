import request from '@/utils/request'

// 获取首页数据
export function getHomeData() {
  return request({
    url: '/home/data'
  })
}

// 获取消息通知
export function getMessageList() {
  return request({
    url: '/home/notice'
  })
}
