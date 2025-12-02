import request from '@/utils/request'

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
