const mongoose = require('mongoose');

const paymentNodeTemplateSchema = new mongoose.Schema({
  nodeName: { type: String, required: true },
  percent: { type: Number, required: true, min: 0, max: 100 },
  offsetDays: { type: Number, default: 0 },
  offsetField: { type: String, enum: ['signDate', 'effectiveDate', 'expiryDate'], default: 'effectiveDate' },
  condition: { type: String }
});

const contractTemplateSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  icon: { type: String, default: 'file-text' },
  type: { type: String, enum: ['采购', '销售', '劳务', '租赁'], required: true },
  paymentMethod: { type: String, enum: ['一次性', '分期', '里程碑'], required: true },
  defaultFields: {
    remarks: { type: String },
    relatedOrderNo: { type: String },
    relatedProjectNo: { type: String }
  },
  paymentNodes: [paymentNodeTemplateSchema],
  isSystem: { type: Boolean, default: true },
  isActive: { type: Boolean, default: true },
  sortOrder: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('ContractTemplate', contractTemplateSchema);
