<template>
  <!-- action是自动上传的地址 hr项目不需要 hr项目是手动上传 action设为空字符串即可-->
  <!-- show-file-list为是否展示列表选项 -->
  <el-upload
    class="avatar-uploader"
    action=""
    :show-file-list="false"
    :before-upload="beforeAvatarUpload"
    :http-request="uploadImage"
  >
    <img v-if="value" :src="value" class="avatar">
    <i v-else class="el-icon-plus avatar-uploader-icon" />
  </el-upload>
</template>

<script>
import COS from 'cos-js-sdk-v5'

export default {
  props: {
    value: {
      type: String,
      default: ''
    }
  },
  methods: {
    // 检查函数 判断文件类型以及大小 会return true(继续上传)或false(停止上传)
    beforeAvatarUpload(file) {
      // includes是ES7新语法 用于判断数组是否包含指定的元素，返回布尔值（true/false）
      const isJPG = ['image/jpeg', 'image/png', 'image/gif', 'image/bmp'].includes(file.type)
      const isLt2M = file.size / 1024 / 1024 < 5 // 大小不能超过5m
      if (!isJPG) {
        this.$message.error('上传头像图片只能是 JPG PNG GIF BMP 格式!')
      }
      if (!isLt2M) {
        this.$message.error('上传头像图片大小不能超过 5MB!')
      }
      return isJPG && isLt2M
    },
    // 选择图片上传(手动上传)
    uploadImage(params) {
      const cos = new COS({
        SecretId: 'AKIDaMwIQL2WmodEbkfNr8HOJ0TjlZ9VeZGj',
        SecretKey: 'IM9mESTGySingMo34sTnvpW0GPL8kANM'
      }) // 完成cos对象的初始化
      cos.putObject({
        Bucket: 'practice-sl-1391314879', // 存储桶名称
        Region: 'ap-guangzhou', // 地域名称
        Key: params.file.name, // 文件名称
        StorageClass: 'STANDARD', // 固定值
        Body: params.file // 文件名称
      }, (err, data) => {
        if (data.statusCode === 200 && data.Location) {
          // 拿到了腾讯云返回的地址
          // 通过input自定义事件将地址传出去
          this.$emit('input', 'http://' + data.Location) // 将地址返回
        } else {
          this.$message.error(err.message) // 错误信息提示
        }
      })
    }
  }
}
</script>

<style>
  .avatar-uploader .el-upload {
    border: 1px dashed #d9d9d9;
    border-radius: 6px;
    cursor: pointer;
    position: relative;
    overflow: hidden;
  }
  .avatar-uploader .el-upload:hover {
    border-color: #409EFF;
  }
  .avatar-uploader-icon {
    font-size: 28px;
    color: #8c939d;
    width: 178px;
    height: 178px;
    line-height: 178px;
    text-align: center;
  }
  .avatar {
    width: 178px;
    height: 178px;
    display: block;
  }
</style>
