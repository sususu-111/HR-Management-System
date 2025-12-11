import request from '@/utils/request'

//  接口文档：https://s.apifox.cn/e2644216-aad4-4529-a630-78f0631ab076/api-45197373

// 获取角色列表
export function getRoleList(params) {
  return request({
    url: '/sys/role',
    params // 查询参数，最终会拼到url地址后面
  })
}

// 新增角色
export function addRole(data) {
  return request({
    url: '/sys/role',
    method: 'post',
    data
  })
}

// 修改更新角色
export function updateRole(data) {
  return request({
    url: `/sys/role/${data.id}`,
    method: 'put',
    data
  })
}

// 删除角色
export function delRole(id) {
  return request({
    url: `/sys/role/${id}`,
    method: 'delete',
    id
  })
}

// 获取角色详情
export function getRoleDetail(id) {
  return request({
    url: `/sys/role/${id}`,
    id
  })
}

// 分配权限
export function assignPrem(data) {
  return request({
    url: '/sys/role/assignPrem',
    method: 'put',
    data
  })
}
