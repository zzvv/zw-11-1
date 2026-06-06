import { useState, useEffect } from 'react'
import { X, FileText, ShoppingCart, Building2, Truck, Users, KeyRound, Zap, Check, Sparkles } from 'lucide-react'
import { useContracts } from '../context/ContractContext'

const iconMap = {
  'file-text': FileText,
  'shopping-cart': ShoppingCart,
  'building-2': Building2,
  'truck': Truck,
  'users': Users,
  'key-round': KeyRound,
  'zap': Zap
}

const getTypeColor = (type) => {
  switch (type) {
    case '采购': return 'bg-blue-100 text-blue-700'
    case '销售': return 'bg-green-100 text-green-700'
    case '劳务': return 'bg-purple-100 text-purple-700'
    case '租赁': return 'bg-orange-100 text-orange-700'
    default: return 'bg-gray-100 text-gray-700'
  }
}

export default function TemplateSelector({ onSelect, onClose }) {
  const { templates, fetchTemplates, initTemplates } = useContracts()
  const [selectedId, setSelectedId] = useState(null)
  const [filterType, setFilterType] = useState('')

  useEffect(() => {
    const loadTemplates = async () => {
      const res = await fetchTemplates()
      if (!res || !res.data || res.data.length === 0) {
        await initTemplates()
      }
    }
    loadTemplates()
  }, [fetchTemplates, initTemplates])

  const filteredTemplates = filterType
    ? templates.filter(t => t.type === filterType)
    : templates

  const handleConfirm = () => {
    const selected = templates.find(t => t._id === selectedId)
    if (selected) onSelect(selected)
  }

  const types = ['采购', '销售', '劳务', '租赁']

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-auto">
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="text-primary-600" size={22} />
            <h2 className="text-lg font-bold">合同模板速建</h2>
            <span className="text-sm text-gray-500 ml-2">选择预设模板，快速生成合同草稿和付款节点</span>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm text-gray-600 font-medium">按业务场景筛选：</span>
            <button
              onClick={() => setFilterType('')}
              className={`px-3 py-1 text-sm rounded-full transition-colors ${
                !filterType ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              全部
            </button>
            {types.map(t => (
              <button
                key={t}
                onClick={() => setFilterType(t)}
                className={`px-3 py-1 text-sm rounded-full transition-colors ${
                  filterType === t ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {filteredTemplates.length === 0 ? (
            <div className="text-center py-12 text-gray-400">暂无可用模板</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTemplates.map(template => {
                const IconComponent = iconMap[template.icon] || FileText
                const isSelected = selectedId === template._id
                return (
                  <div
                    key={template._id}
                    onClick={() => setSelectedId(template._id)}
                    className={`relative cursor-pointer rounded-xl border-2 p-4 transition-all ${
                      isSelected
                        ? 'border-primary-500 bg-primary-50 shadow-md'
                        : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
                    }`}
                  >
                    {isSelected && (
                      <div className="absolute top-3 right-3 w-5 h-5 rounded-full bg-primary-600 flex items-center justify-center">
                        <Check size={14} className="text-white" />
                      </div>
                    )}
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        isSelected ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600'
                      }`}>
                        <IconComponent size={20} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-gray-900 truncate">{template.name}</h3>
                          <span className={`text-xs px-2 py-0.5 rounded-full flex-shrink-0 ${getTypeColor(template.type)}`}>
                            {template.type}
                          </span>
                        </div>
                        <p className="text-sm text-gray-500 mb-3 line-clamp-2">{template.description}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-400">
                            付款方式：{template.paymentMethod}
                          </span>
                          <span className="text-xs text-primary-600 font-medium">
                            {template.paymentNodes?.length || 0} 个付款节点
                          </span>
                        </div>
                      </div>
                    </div>
                    {isSelected && template.paymentNodes && template.paymentNodes.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-primary-200 space-y-2">
                        <div className="text-xs font-medium text-gray-700 mb-1">预设付款节点：</div>
                        {template.paymentNodes.map((node, idx) => (
                          <div key={idx} className="flex items-center justify-between text-xs bg-white rounded-md px-2 py-1.5">
                            <span className="text-gray-700">{node.nodeName}</span>
                            <span className="font-semibold text-primary-600">{node.percent}%</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button onClick={onClose} className="btn-secondary">取消</button>
            <button
              onClick={handleConfirm}
              disabled={!selectedId}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              使用此模板创建
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
