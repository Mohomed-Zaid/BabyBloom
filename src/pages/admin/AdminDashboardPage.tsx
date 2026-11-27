import React from 'react'
import {
  Banknote,
  ShoppingBag,
  Package,
  TrendingUp,
  AlertTriangle,
  Plus,
  ArrowUpRight,
} from 'lucide-react'
import { Card } from '../../components/common/Card'
import { Button } from '../../components/common/Button'
import { Badge } from '../../components/common/Badge'

export const AdminDashboardPage: React.FC = () => {
  const stats = [
    {
      label: 'Monthly Revenue',
      value: 'LKR 1,842,500',
      change: '+14.2% vs last mo.',
      isPositive: true,
      icon: Banknote,
      color: 'rose',
    },
    {
      label: 'Total Orders',
      value: '342',
      change: '+8.1% vs last mo.',
      isPositive: true,
      icon: ShoppingBag,
      color: 'amber',
    },
    {
      label: 'Active Catalog Items',
      value: '48 items',
      change: '4 low in stock',
      isPositive: false,
      icon: Package,
      color: 'blue',
    },
    {
      label: 'Avg. Order Value',
      value: 'LKR 5,380',
      change: '+4.5% conversion',
      isPositive: true,
      icon: TrendingUp,
      color: 'emerald',
    },
  ]

  const recentOrders = [
    {
      id: 'ORD-7291',
      customer: 'Sarah Jenkins',
      items: 'Organic Swaddle (x2), Bunny Rattle',
      total: 'LKR 6,700',
      status: 'Paid',
      date: '10 mins ago',
    },
    {
      id: 'ORD-7290',
      customer: 'Michael Vance',
      items: 'Pastel Rainbow Stacker',
      total: 'LKR 3,400',
      status: 'Processing',
      date: '45 mins ago',
    },
    {
      id: 'ORD-7289',
      customer: 'Amara Chen',
      items: 'Silicone Cloud LED Nightlight',
      total: 'LKR 2,800',
      status: 'Shipped',
      date: '2 hours ago',
    },
    {
      id: 'ORD-7288',
      customer: 'Jessica Miller',
      items: 'Gentle Bloom Gift Box',
      total: 'LKR 4,800',
      status: 'Paid',
      date: '4 hours ago',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Page Title & Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-gray-900">Store Dashboard</h1>
          <p className="text-xs text-gray-500 mt-1">
            Real-time performance snapshot for Baby Bloom e-commerce.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => alert('Export report placeholder')}
          >
            Export Reports
          </Button>
          <Button
            variant="primary"
            size="sm"
            leftIcon={<Plus className="w-3.5 h-3.5" />}
            onClick={() => alert('New product modal placeholder')}
          >
            Add New Product
          </Button>
        </div>
      </div>

      {/* Supabase & Backend Status Alert Banner */}
      <div className="bg-white rounded-2xl p-4 border border-rose-100 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse" />
          <div>
            <div className="text-xs font-semibold text-gray-800">
              Supabase Backend Service Initialized
            </div>
            <div className="text-[11px] text-gray-500">
              PostgreSQL schema, storage bucket configuration, and auth policies ready for migration.
            </div>
          </div>
        </div>
        <Badge variant="success" size="sm">
          Healthy
        </Badge>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.label} className="p-5" hoverable>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-gray-500">{stat.label}</span>
                <div className="w-9 h-9 rounded-xl bg-rose-50 flex items-center justify-center text-rose-500">
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-bold text-gray-900 mt-3">{stat.value}</div>
              <div className="mt-2 flex items-center gap-1.5 text-xs">
                <span
                  className={
                    stat.isPositive
                      ? 'text-emerald-600 font-semibold'
                      : 'text-amber-600 font-semibold'
                  }
                >
                  {stat.change}
                </span>
              </div>
            </Card>
          )
        })}
      </div>

      {/* Recent Orders Section */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-semibold text-gray-900">Recent Customer Orders</h2>
            <p className="text-xs text-gray-400">Incoming purchases awaiting fulfillment</p>
          </div>
          <button
            type="button"
            className="text-xs font-semibold text-rose-500 hover:text-rose-600 flex items-center gap-1"
          >
            <span>View All Orders</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-rose-50 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                <th className="pb-3">Order ID</th>
                <th className="pb-3">Customer</th>
                <th className="pb-3">Items</th>
                <th className="pb-3">Total</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rose-50 text-xs text-gray-700">
              {recentOrders.map((order) => (
                <tr key={order.id} className="hover:bg-rose-50/30 transition-colors">
                  <td className="py-3.5 font-semibold text-gray-900">{order.id}</td>
                  <td className="py-3.5">{order.customer}</td>
                  <td className="py-3.5 text-gray-500">{order.items}</td>
                  <td className="py-3.5 font-semibold">{order.total}</td>
                  <td className="py-3.5">
                    <Badge
                      variant={
                        order.status === 'Paid'
                          ? 'success'
                          : order.status === 'Shipped'
                          ? 'cream'
                          : 'warning'
                      }
                      size="sm"
                    >
                      {order.status}
                    </Badge>
                  </td>
                  <td className="py-3.5 text-right text-gray-400">{order.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Low Stock Attention Warning Card */}
      <div className="bg-amber-50/60 border border-amber-200/60 rounded-2xl p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
          <div className="text-xs text-amber-900">
            <span className="font-semibold block">2 Products reaching low stock threshold</span>
            Silicone Cloud LED Nightlight (15 remaining), Pastel Rainbow Stacker (22 remaining).
          </div>
        </div>
        <Button variant="secondary" size="sm" onClick={() => alert('Restock list placeholder')}>
          Review Stock
        </Button>
      </div>
    </div>
  )
}
