<template>
  <el-dialog
    width="500px"
    title="员工导入"
    :visible="showExcelDialog"
    @close="$emit('update:showExcelDialog', false)"
  >
    <el-row type="flex" justify="center">
      <div class="upload-excel">
        <!-- type="file"文件选择器  accept=".xlsx, .xls"只接收该类文件 -->
        <!-- @change="uploadChange"选择文件后触发该事件 -->
        <input
          ref="excel-upload-input"
          class="excel-upload-input"
          type="file"
          accept=".xlsx, .xls"
          @change="uploadChange"
        >
        <div class="drop">
          <i class="el-icon-upload" />
          <el-button type="text" @click="getTemplate">下载导入模板</el-button>
          <span>将文件拖到此处或
            <el-button type="text" @click="handelUpload">点击上传</el-button>
          </span>
        </div>
      </div>
    </el-row>
    <el-row type="flex" justify="end">
      <!-- update:props(属性名，值) 可以直接修改.sync修饰符的属性值 -->
      <el-button size="mini" type="primary" @click="$emit('update:showExcelDialog', false)">取消</el-button>
    </el-row>
  </el-dialog>
</template>
<script>
import { getExportTemplate, uploadExcel } from '@/api/employee'
import FileSaver from 'file-saver'
export default {
  props: {
    showExcelDialog: {
      type: Boolean,
      default: false
    }
  },
  methods: {
    async getTemplate() {
      const data = await getExportTemplate()
      // 调用FileSaver.saveAs(blob对象, 文件名称)
      FileSaver.saveAs(data, '员工的导入模板.xlsx') // 下载文件
    },
    // 弹出文件选择器 只有一种方式  把input框里的type属性设置为file
    handelUpload() {
      // 此方法适用于ref的名称有分隔符的情况 this.$refs.属性名和this.$refs.['属性名']是等价的 通过此方法触发input对象的click()事件
      this.$refs['excel-upload-input'].click()
    },
    // 调用上传接口 event是原生事件会返回的数据
    async uploadChange(event) {
      const files = event.target.files // 通过点击input选择的文件列表
      if (files.length > 0) {
        // 大于0 说明有文件要上传 此时就可以调接口
        const data = new FormData() // 接口文档要求上传form-data的数据 则此时需要在这一步创建FormData的实例对象
        data.append('file', files[0]) // 将files的第一个文件参数传入到data中
        try {
          await uploadExcel(data)
          // 上传成功后关闭弹层，重新加载数据并提示消息
          this.$emit('uploadSuccess') // 通知父组件 上传成功
          this.$emit('update:showExcelDialog', false) // 关闭弹层
          // this.$refs['excel-upload-input'].value = ''
        } catch (error) {
          // 捕获失败
          // this.$refs['excel-upload-input'].value = ''
        } finally {
          // 在finally里写这段代码 不管成功与否都会执行这段代码 就可以省略上述的成功失败的返回结果
          this.$refs['excel-upload-input'].value = ''
        }
      }
    }
  }
}
</script>

<style scoped lang="scss">
    .upload-excel {
      display: flex;
      justify-content: center;
      margin: 20px;
      width: 360px;
      height: 180px;
      align-items: center;
      color: #697086;
      .excel-upload-input {
        display: none;
        z-index: -9999;
      }
      .btn-upload,
      .drop {
        border: 1px dashed #dcdfe6;
        width: 100%;
        height: 100%;
        text-align: center;
        line-height: 160px;
        border-radius: 8px;
        display: flex;
        flex-direction: column;
        justify-content: center;
      }
      .drop {
        line-height: 40px;
        color: #bbb;
        i {
          font-size: 60px;
          display: block;
          color: #c0c4cc;
        }
      }
    }
</style>
