import request from '@/utils/request'

// 获取权限列表
export function getPermissionList() {
  return request({
    url: '/sys/permission'
  })
}

// 新增权限
export function addPermission(data) {
  return request({
    url: '/sys/permission',
    method: 'post',
    data
  })
}

// 修改权限详情
export function editPermission(data) {
  return request({
    url: `/sys/permission/${data.id}`,
    method: 'put',
    data
  })
}

// 获取权限点详情
export function getPermissionDetail(id) {
  return request({
    url: `/sys/permission/${id}`,
    id
  })
}

// 删除权限点
export function delPermission(id) {
  return request({
    url: `/sys/permission/${id}`,
    method: 'delete',
    id
  })
}
