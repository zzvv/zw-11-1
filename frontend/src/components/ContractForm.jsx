import { useState, useEffect, useMemo } from 'react'
import { X, Sparkles, Calendar, Clock, AlertCircle } from 'lucide-react'
import { useContracts } from '../context/ContractContext'
import moment from 'moment'

const contractTypes = ['采购', '销售', '劳务', '租赁']
const paymentMethods = ['一次性', '分期', '里程碑']

export default function ContractForm({ contract, onClose, template }) {
  const { createContract, updateContract, createContractFromTemplate } = useContracts()
  const [form, setForm] = useState({
    contractNo: '',
    name: '',
    type: '采购',
    partyA: { name: '', contact: '', address: '' },
    partyB: { name: '', contact: '', address: '' },
    amount: '',
    signDate: '',
    effectiveDate: '',
    expiryDate: '',
    paymentMethod: '一次性',
    relatedOrderNo: '',
    relatedProjectNo: '',
    remarks: ''
  })

  useEffect(() => {
    if (contract) {
      setForm({
        ...contract,
        signDate: contract.signDate ? moment(contract.signDate).format('YYYY-MM-DD') : '',
        effectiveDate: contract.effectiveDate ? moment(contract.effectiveDate).format('YYYY-MM-DD') : '',
        expiryDate: contract.expiryDate ? moment(contract.expiryDate).format('YYYY-MM-DD') : ''
      })
    } else if (template) {
      setForm(prev => ({
        ...prev,
        type: template.type,
        paymentMethod: template.paymentMethod,
        remarks: template.defaultFields?.remarks || prev.remarks,
        relatedOrderNo: template.defaultFields?.relatedOrderNo || prev.relatedOrderNo,
        relatedProjectNo: template.defaultFields?.relatedProjectNo || prev.relatedProjectNo
      }))
    }
  }, [contract, template])

  const previewPaymentNodes = useMemo(() => {
    if (!template || !template.paymentNodes || !form.amount || !form.signDate || !form.effectiveDate || !form.expiryDate) {
      return null
    }
    const amount = Number(form.amount)
    if (isNaN(amount) || amount <= 0) return null

    return template.paymentNodes.map(node => {
      let baseDate
      if (node.offsetField === 'signDate') {
        baseDate = moment(form.signDate)
      } else if (node.offsetField === 'expiryDate') {
        baseDate = moment(form.expiryDate)
      } else {
        baseDate = moment(form.effectiveDate)
      }
      const dueDate = baseDate.add(node.offsetDays || 0, 'days')
      const nodeAmount = Math.round((amount * node.percent / 100) * 100) / 100
      return {
        ...node,
        dueDate: dueDate.format('YYYY-MM-DD'),
        amount: nodeAmount
      }
    })
  }, [template, form.amount, form.signDate, form.effectiveDate, form.expiryDate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    const payload = {
      ...form,
      amount: Number(form.amount),
      signDate: new Date(form.signDate),
      effectiveDate: new Date(form.effectiveDate),
      expiryDate: new Date(form.expiryDate)
    }
    if (contract) {
      await updateContract(contract._id, payload)
    } else if (template) {
      await createContractFromTemplate(template._id, payload)
    } else {
      await createContract(payload)
    }
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-auto">
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold">
              {contract ? '编辑合同' : template ? '使用模板创建合同' : '新增合同'}
            </h2>
            {template && (
              <div className="flex items-center gap-1.5 mt-1 text-sm text-primary-600">
                <Sparkles size={14} />
                <span>模板：{template.name}</span>
                <span className="text-gray-400 mx-1">·</span>
                <span>将自动生成 {template.paymentNodes?.length || 0} 个付款节点</span>
              </div>
            )}
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {template && template.paymentNodes && previewPaymentNodes && (
            <div className="bg-primary-50 border border-primary-200 rounded-xl p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-primary-700 mb-3">
                <Clock size={16} />
                <span>付款节点预览（基于模板自动生成，保存后将自动创建）</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {previewPaymentNodes.map((node, idx) => (
                  <div key={idx} className="bg-white rounded-lg p-3 border border-primary-100">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-gray-800 text-sm">{node.nodeName}</span>
                      <span className="text-primary-600 font-semibold text-sm">{node.percent}%</span>
                    </div>
                    <div className="text-xs text-gray-500 space-y-0.5">
                      <div className="flex items-center gap-1">
                        <Calendar size={12} />
                        <span>{node.dueDate}</span>
                      </div>
                      <div>金额：¥{node.amount.toLocaleString()}</div>
                      {node.condition && (
                        <div className="text-gray-400">{node.condition}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {template && template.paymentNodes && !previewPaymentNodes && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-2">
              <AlertCircle size={18} className="text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-amber-700">
                <div className="font-medium">填写金额和日期后可预览付款节点</div>
                <div className="text-amber-600 mt-0.5">请先填写合同金额、签订日期、生效日期和到期日期</div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">合同编号 *</label>
              <input required className="form-input" value={form.contractNo} onChange={e => setForm({ ...form, contractNo: e.target.value })} />
            </div>
            <div>
              <label className="form-label">合同名称 *</label>
              <input required className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="form-label">合同类型 *</label>
              <select
                className="form-input"
                value={form.type}
                onChange={e => setForm({ ...form, type: e.target.value })}
                disabled={!!template}
              >
                {contractTypes.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">合同金额 *</label>
              <input required type="number" min="0" className="form-input" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} />
            </div>
            <div>
              <label className="form-label">签订日期 *</label>
              <input required type="date" className="form-input" value={form.signDate} onChange={e => setForm({ ...form, signDate: e.target.value })} />
            </div>
            <div>
              <label className="form-label">生效日期 *</label>
              <input required type="date" className="form-input" value={form.effectiveDate} onChange={e => setForm({ ...form, effectiveDate: e.target.value })} />
            </div>
            <div>
              <label className="form-label">到期日期 *</label>
              <input required type="date" className="form-input" value={form.expiryDate} onChange={e => setForm({ ...form, expiryDate: e.target.value })} />
            </div>
            <div>
              <label className="form-label">付款方式 *</label>
              <select
                className="form-input"
                value={form.paymentMethod}
                onChange={e => setForm({ ...form, paymentMethod: e.target.value })}
                disabled={!!template}
              >
                {paymentMethods.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">甲方信息</h3>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="form-label">名称 *</label>
                <input required className="form-input" value={form.partyA.name} onChange={e => setForm({ ...form, partyA: { ...form.partyA, name: e.target.value } })} />
              </div>
              <div>
                <label className="form-label">联系人</label>
                <input className="form-input" value={form.partyA.contact} onChange={e => setForm({ ...form, partyA: { ...form.partyA, contact: e.target.value } })} />
              </div>
              <div>
                <label className="form-label">地址</label>
                <input className="form-input" value={form.partyA.address} onChange={e => setForm({ ...form, partyA: { ...form.partyA, address: e.target.value } })} />
              </div>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">乙方信息</h3>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="form-label">名称 *</label>
                <input required className="form-input" value={form.partyB.name} onChange={e => setForm({ ...form, partyB: { ...form.partyB, name: e.target.value } })} />
              </div>
              <div>
                <label className="form-label">联系人</label>
                <input className="form-input" value={form.partyB.contact} onChange={e => setForm({ ...form, partyB: { ...form.partyB, contact: e.target.value } })} />
              </div>
              <div>
                <label className="form-label">地址</label>
                <input className="form-input" value={form.partyB.address} onChange={e => setForm({ ...form, partyB: { ...form.partyB, address: e.target.value } })} />
              </div>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">关联信息</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="form-label">关联订单编号</label>
                <input className="form-input" value={form.relatedOrderNo} onChange={e => setForm({ ...form, relatedOrderNo: e.target.value })} />
              </div>
              <div>
                <label className="form-label">关联项目编号</label>
                <input className="form-input" value={form.relatedProjectNo} onChange={e => setForm({ ...form, relatedProjectNo: e.target.value })} />
              </div>
            </div>
          </div>

          <div>
            <label className="form-label">备注</label>
            <textarea rows={3} className="form-input" value={form.remarks} onChange={e => setForm({ ...form, remarks: e.target.value })} />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button type="button" onClick={onClose} className="btn-secondary">取消</button>
            <button type="submit" className="btn-primary">
              {template ? '保存并生成付款计划' : '保存'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
