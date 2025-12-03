import request from '@/utils/request'

// 接口文档：https://s.apifox.cn/e2644216-aad4-4529-a630-78f0631ab076/api-45197366

// 获取组织架构数据
export function getDepartment() {
  return request({
    url: '/company/department'
  })
}
/* #regin 组织架构数据展示
{
    "success": true,
    "code": 0,
    "data": {
        "id": 0,
        "pid": 0,
        "name": "string",
        "code": "string",
        "managerName": "string",
        "managerId": 0,
        "introduce": "string",
        "createTime": "string"
    },
    "message": "string"
}
#endrigin */

// 获取部门负责人数据
export function getManagerList() {
  return request({
    url: '/sys/user/simple'
  })
}
/* #regin 部门负责人数据展示
{
    "success": true,
    "code": 0,
    "data": [
        {
            "id": "string",
            "username": "string"
        }
    ],
    "message": "string"
}
  #endregin  */

// 新增组织
export function addDepartment(data) {
  return request({
    url: '/company/department',
    method: 'post',
    data
  })
}

// 获取部门详情
export function getDepartmentDetail(id) {
  return request({
    url: `/company/department/${id}`
  })
}

// 更新部门信息
export function updateDepartment(data) {
  return request({
    url: `/company/department/${data.id}`,
    method: 'put',
    data
  })
}

// 删除部门
export function delDepartment(id) {
  return request({
    url: `/company/department/${id}`,
    method: 'delete',
    id
  })
}
