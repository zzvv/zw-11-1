const express = require('express');
const router = express.Router();
const ContractTemplate = require('../models/ContractTemplate');

const systemTemplates = [
  {
    name: '标准物资采购合同',
    description: '适用于常规物资、设备采购场景，预付款+到货验收+尾款的三段式付款',
    icon: 'shopping-cart',
    type: '采购',
    paymentMethod: '分期',
    defaultFields: {
      remarks: '本合同适用标准物资采购条款，货物质量按国家标准执行。'
    },
    paymentNodes: [
      { nodeName: '合同预付款', percent: 30, offsetDays: 3, offsetField: 'effectiveDate', condition: '合同生效后3个工作日内支付' },
      { nodeName: '到货验收款', percent: 60, offsetDays: 30, offsetField: 'effectiveDate', condition: '货物到货并验收合格后支付' },
      { nodeName: '质量保证金', percent: 10, offsetDays: 90, offsetField: 'expiryDate', condition: '质保期满无质量问题后支付' }
    ],
    isSystem: true,
    sortOrder: 1
  },
  {
    name: '工程建设项目合同',
    description: '适用于工程建设、施工安装场景，按里程碑节点付款',
    icon: 'building-2',
    type: '采购',
    paymentMethod: '里程碑',
    defaultFields: {
      remarks: '本合同适用工程建设标准条款，按实际完成工程量结算。'
    },
    paymentNodes: [
      { nodeName: '开工预付款', percent: 10, offsetDays: 5, offsetField: 'effectiveDate', condition: '施工人员及设备进场后支付' },
      { nodeName: '基础完工款', percent: 20, offsetDays: 0, offsetField: 'effectiveDate', condition: '基础工程验收合格后支付' },
      { nodeName: '主体完工款', percent: 30, offsetDays: 0, offsetField: 'effectiveDate', condition: '主体结构封顶验收后支付' },
      { nodeName: '竣工验收款', percent: 30, offsetDays: 0, offsetField: 'effectiveDate', condition: '整体竣工验收合格后支付' },
      { nodeName: '质保金', percent: 10, offsetDays: 365, offsetField: 'effectiveDate', condition: '竣工验收满一年无质量问题支付' }
    ],
    isSystem: true,
    sortOrder: 2
  },
  {
    name: '标准产品销售合同',
    description: '适用于产品销售、货物卖出场景，款到发货或分期付款',
    icon: 'truck',
    type: '销售',
    paymentMethod: '分期',
    defaultFields: {
      remarks: '本合同适用标准销售条款，按约定时间交付货物。'
    },
    paymentNodes: [
      { nodeName: '订单定金', percent: 30, offsetDays: 3, offsetField: 'signDate', condition: '合同签订后3个工作日内支付' },
      { nodeName: '发货前付款', percent: 60, offsetDays: 0, offsetField: 'effectiveDate', condition: '货物生产完毕发货前支付' },
      { nodeName: '质保金', percent: 10, offsetDays: 30, offsetField: 'expiryDate', condition: '验收合格满30天无质量问题支付' }
    ],
    isSystem: true,
    sortOrder: 3
  },
  {
    name: '劳务服务外包合同',
    description: '适用于人员外包、劳务服务场景，按月度或季度结算',
    icon: 'users',
    type: '劳务',
    paymentMethod: '分期',
    defaultFields: {
      remarks: '本合同适用劳务服务标准条款，服务人员需遵守甲方规章制度。'
    },
    paymentNodes: [
      { nodeName: '首月服务费', percent: 100, offsetDays: 10, offsetField: 'effectiveDate', condition: '每月10日前支付上月服务费（本模板为首月）' }
    ],
    isSystem: true,
    sortOrder: 4
  },
  {
    name: '设备/场地租赁合同',
    description: '适用于设备租赁、场地租赁场景，按周期支付租金',
    icon: 'key-round',
    type: '租赁',
    paymentMethod: '分期',
    defaultFields: {
      remarks: '本合同适用租赁标准条款，租赁期满需完好归还租赁物。'
    },
    paymentNodes: [
      { nodeName: '租赁押金', percent: 100, offsetDays: 3, offsetField: 'signDate', condition: '合同签订后3个工作日内支付押金（相当于一个月租金）' },
      { nodeName: '首期租金', percent: 100, offsetDays: 5, offsetField: 'effectiveDate', condition: '起租后5个工作日内支付首期租金' }
    ],
    isSystem: true,
    sortOrder: 5
  },
  {
    name: '一次性采购/销售合同',
    description: '适用于小额、简单的一次性交易场景，一次性付款',
    icon: 'zap',
    type: '采购',
    paymentMethod: '一次性',
    defaultFields: {
      remarks: '本合同为一次性交易，款清发货/交货。'
    },
    paymentNodes: [
      { nodeName: '合同全款', percent: 100, offsetDays: 3, offsetField: 'effectiveDate', condition: '合同生效后3个工作日内一次性支付全部款项' }
    ],
    isSystem: true,
    sortOrder: 6
  }
];

router.get('/init', async (req, res) => {
  try {
    const count = await ContractTemplate.countDocuments({ isSystem: true });
    if (count > 0) {
      return res.json({ success: true, message: '系统模板已存在，无需初始化' });
    }
    const result = await ContractTemplate.insertMany(systemTemplates);
    res.json({ success: true, data: result, message: `成功初始化 ${result.length} 个系统模板` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const { type } = req.query;
    const filter = { isActive: true };
    if (type) filter.type = type;
    const templates = await ContractTemplate.find(filter).sort({ sortOrder: 1, createdAt: -1 });
    res.json({ success: true, data: templates });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const template = await ContractTemplate.findById(req.params.id);
    if (!template) return res.status(404).json({ success: false, message: '模板不存在' });
    res.json({ success: true, data: template });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const template = new ContractTemplate({ ...req.body, isSystem: false });
    await template.save();
    res.status(201).json({ success: true, data: template });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const template = await ContractTemplate.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!template) return res.status(404).json({ success: false, message: '模板不存在' });
    res.json({ success: true, data: template });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const template = await ContractTemplate.findById(req.params.id);
    if (!template) return res.status(404).json({ success: false, message: '模板不存在' });
    if (template.isSystem) {
      return res.status(400).json({ success: false, message: '系统模板不可删除' });
    }
    await ContractTemplate.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: '模板已删除' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
