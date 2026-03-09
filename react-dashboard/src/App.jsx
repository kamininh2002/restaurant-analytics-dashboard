import { useEffect, useState, useMemo } from "react";
import api from "./lib/api";
import { 
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { 
  LayoutDashboard, ReceiptText, TrendingUp, DollarSign, ShoppingBag, Clock, Trophy, Filter, X
} from 'lucide-react';

function App() {
  const [activeTab, setActiveTab] = useState("analytics");
  const [restaurants, setRestaurants] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  
  // Orders State
  const [allOrders, setAllOrders] = useState([]); 
  const [loading, setLoading] = useState(true);

  // --- Filter States ---
  const [selectedRestaurant, setSelectedRestaurant] = useState("");
  const [startDate, setStartDate] = useState("2025-06-22");
  const [endDate, setEndDate] = useState("2025-06-28");
  const [minAmount, setMinAmount] = useState("");
  const [maxAmount, setMaxAmount] = useState("");
  const [startHour, setStartHour] = useState("");
  const [endHour, setEndHour] = useState("");

  // --- Pagination State for Orders ---
  const [currentPage, setCurrentPage] = useState(1);
  const ordersPerPage = 15;

  // 1. Initial Data Load (Restaurants & ALL Orders)
  useEffect(() => {
    // Fetch restaurants
    api.get("/restaurants")
      .then((res) => setRestaurants(res.data.data))
      .catch((err) => console.error("Error fetching restaurants list:", err));

    // Fetch ALL orders once for the order history table
    api.get("/orders")
      .then((res) => setAllOrders(res.data.data || []))
      .catch((err) => console.error("Error fetching orders:", err));
  }, []);

  // 2. Fetch Analytics Data whenever ANY filter changes
  useEffect(() => {
    setLoading(true);
    const params = {};
    if (selectedRestaurant) params.restaurant_id = selectedRestaurant;
    if (startDate && endDate) {
      params.start_date = startDate;
      params.end_date = endDate;
    }
    if (minAmount) params.min_amount = minAmount;
    if (maxAmount) params.max_amount = maxAmount;
    if (startHour) params.start_hour = startHour;
    if (endHour) params.end_hour = endHour;

    api.get("/analytics", { params })
      .then((res) => {
        setAnalytics(res.data.data);
        setLoading(false);
        setCurrentPage(1); // Reset table pagination when filters change
      })
      .catch((err) => {
        console.error("Error fetching dashboard data:", err);
        setLoading(false);
      });
  }, [selectedRestaurant, startDate, endDate, minAmount, maxAmount, startHour, endHour]);

  // --- Dynamic Frontend Filtering for the Orders Table ---
  const filteredOrders = useMemo(() => {
    return allOrders.filter(order => {
      let matches = true;
      
      // FIX: Use raw substring extraction to completely bypass browser timezone shifting
      // This ensures all 200 orders are correctly captured based on their UTC string.
      const oDateStr = order.order_time.substring(0, 10);
      const oHour = parseInt(order.order_time.substring(11, 13), 10);
      
      if (selectedRestaurant && order.restaurant_id.toString() !== selectedRestaurant) matches = false;
      if (startDate && oDateStr < startDate) matches = false;
      if (endDate && oDateStr > endDate) matches = false;
      if (minAmount && order.order_amount < parseFloat(minAmount)) matches = false;
      if (maxAmount && order.order_amount > parseFloat(maxAmount)) matches = false;
      if (startHour !== "" && oHour < parseInt(startHour)) matches = false;
      if (endHour !== "" && oHour > parseInt(endHour)) matches = false;

      return matches;
    });
  }, [allOrders, selectedRestaurant, startDate, endDate, minAmount, maxAmount, startHour, endHour]);

  // --- Calculate Summary Metrics ---
  const totalRevenue = analytics?.daily_trends?.reduce((sum, day) => sum + parseFloat(day.total_revenue), 0) || 0;
  const totalOrders = analytics?.daily_trends?.reduce((sum, day) => sum + parseInt(day.total_orders), 0) || 0;
  const averageOrderValue = totalOrders > 0 ? (totalRevenue / totalOrders).toFixed(2) : "0.00";

  // --- Helpers ---
  const formatCurrency = (amount) => `$${Number(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const resetFilters = () => {
    setSelectedRestaurant(""); setStartDate("2025-06-22"); setEndDate("2025-06-28");
    setMinAmount(""); setMaxAmount(""); setStartHour(""); setEndHour("");
  };

  // Shared Modern Input Classes
  const inputClass = "w-full min-w-0 bg-slate-50 border border-slate-200 text-slate-800 px-3 py-2 rounded-lg text-sm transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 hover:border-slate-300 shadow-sm";

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 font-sans selection:bg-blue-100">
      
      {/* Top Navigation Bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-md shadow-blue-200">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 tracking-tight leading-none">RestaurantIQ</h1>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Analytics Platform</span>
            </div>
          </div>

          <div className="flex h-full">
            <button 
              onClick={() => setActiveTab("analytics")}
              className={`flex items-center gap-2 px-6 border-b-2 font-semibold text-sm transition-all ${activeTab === "analytics" ? "border-blue-600 text-blue-700 bg-blue-50/50" : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50"}`}
            >
              <LayoutDashboard className="w-4 h-4" /> Overview
            </button>
            <button 
              onClick={() => setActiveTab("orders")}
              className={`flex items-center gap-2 px-6 border-b-2 font-semibold text-sm transition-all ${activeTab === "orders" ? "border-blue-600 text-blue-700 bg-blue-50/50" : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50"}`}
            >
              <ReceiptText className="w-4 h-4" /> Orders
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        
        {/* --- Unified Filters Section --- */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/60 mb-8 transition-all relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
          
          <div className="flex justify-between items-center mb-5 pb-4 border-b border-slate-100">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <Filter className="w-4 h-4 text-blue-500" /> Control Panel
            </h3>
            <button onClick={resetFilters} className="text-xs font-semibold px-3 py-1.5 rounded-md flex items-center gap-1 text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors">
              <X className="w-3 h-3" /> Clear Filters
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
            <div className="flex flex-col">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Location</label>
              <select className={inputClass} value={selectedRestaurant} onChange={(e) => setSelectedRestaurant(e.target.value)}>
                <option value="">All Restaurants</option>
                {restaurants.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </div>

            <div className="flex flex-col">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Date Range</label>
              <div className="flex items-center gap-2">
                <input type="date" className={inputClass} value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                <span className="text-slate-300 text-sm">to</span>
                <input type="date" className={inputClass} value={endDate} onChange={(e) => setEndDate(e.target.value)} />
              </div>
            </div>

            <div className="flex flex-col">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Order Value ($)</label>
              <div className="flex items-center gap-2">
                <input type="number" placeholder="Min" className={inputClass} value={minAmount} onChange={(e) => setMinAmount(e.target.value)} />
                <span className="text-slate-300 text-sm">-</span>
                <input type="number" placeholder="Max" className={inputClass} value={maxAmount} onChange={(e) => setMaxAmount(e.target.value)} />
              </div>
            </div>

            <div className="flex flex-col">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Time of Day (0-23)</label>
              <div className="flex items-center gap-2">
                <input type="number" placeholder="Start" min="0" max="23" className={inputClass} value={startHour} onChange={(e) => setStartHour(e.target.value)} />
                <span className="text-slate-300 text-sm">-</span>
                <input type="number" placeholder="End" min="0" max="23" className={inputClass} value={endHour} onChange={(e) => setEndHour(e.target.value)} />
              </div>
            </div>
          </div>
        </div>

        {/* --- Global Loading State --- */}
        {loading ? (
          <div className="flex flex-col items-center justify-center h-64 space-y-4">
            <div className="w-10 h-10 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
            <p className="text-slate-500 font-medium animate-pulse text-sm tracking-wide">Crunching the numbers...</p>
          </div>
        ) : (
          <>
            {/* ========================================== */}
            {/* TAB 1: ANALYTICS OVERVIEW                  */}
            {/* ========================================== */}
            {activeTab === "analytics" && (
              <div className="animate-in fade-in duration-500">
                {/* KPI Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/60 flex items-center justify-between hover:shadow-md transition-shadow">
                    <div>
                      <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Total Revenue</p>
                      <p className="text-3xl font-black text-slate-800 tracking-tight">{formatCurrency(totalRevenue)}</p>
                    </div>
                    <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center border border-emerald-100"><DollarSign className="w-6 h-6"/></div>
                  </div>
                  
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/60 flex items-center justify-between hover:shadow-md transition-shadow">
                    <div>
                      <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Total Orders</p>
                      <p className="text-3xl font-black text-slate-800 tracking-tight">{totalOrders}</p>
                    </div>
                    <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center border border-blue-100"><ShoppingBag className="w-6 h-6"/></div>
                  </div>
                  
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/60 flex items-center justify-between hover:shadow-md transition-shadow">
                    <div>
                      <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Avg Order Value</p>
                      <p className="text-3xl font-black text-slate-800 tracking-tight">{formatCurrency(averageOrderValue)}</p>
                    </div>
                    <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center border border-purple-100"><ReceiptText className="w-6 h-6"/></div>
                  </div>
                  
                  {/* FIX: Peak Hours layout adjusted to prevent overlapping */}
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/60 flex flex-col hover:shadow-md transition-shadow">
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5 shrink-0">
                      <Clock className="w-3.5 h-3.5"/> Peak Hours
                    </p>
                    <div className="overflow-y-auto max-h-[64px] pr-2 space-y-2">
                      {analytics?.peak_hours && analytics.peak_hours.length > 0 ? (
                        analytics.peak_hours.map((ph, i) => (
                          <div key={i} className="flex justify-between items-center text-sm border-b border-slate-50 pb-2 last:border-0 last:pb-0">
                            <span className="text-slate-500 font-medium">{ph.date}</span> 
                            <div className="flex items-center gap-2">
                              <span className="bg-slate-100 px-2 py-0.5 rounded text-slate-700 font-bold text-xs">{ph.hour}:00</span>
                              <span className="text-slate-400 font-medium text-xs w-12 text-right">{ph.order_count} ord</span>
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-slate-400 italic">No peak data available.</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Main Grid: Top 3 & Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Left Column: Top 3 Restaurants */}
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/60 lg:col-span-1 h-fit">
                    <h2 className="text-lg font-extrabold mb-6 text-slate-800 flex items-center gap-2">
                      <Trophy className="w-5 h-5 text-yellow-500 drop-shadow-sm" /> Top Performers
                    </h2>
                    <div className="space-y-3 pt-1">
                      {analytics?.top_restaurants && analytics.top_restaurants.length > 0 ? (
                        analytics.top_restaurants.map((tr, index) => (
                          <div key={tr.restaurant_id} className="group flex items-center justify-between bg-white border border-slate-100 hover:border-blue-200 hover:shadow-md hover:bg-blue-50/30 transition-all p-4 rounded-xl">
                            <div className="flex items-center gap-3">
                              <div className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-sm shadow-sm ${index === 0 ? 'bg-gradient-to-br from-yellow-200 to-yellow-400 text-yellow-800' : index === 1 ? 'bg-gradient-to-br from-slate-200 to-slate-300 text-slate-700' : 'bg-gradient-to-br from-orange-200 to-orange-300 text-orange-800'}`}>
                                #{index + 1}
                              </div>
                              <span className="font-bold text-slate-700">{tr.restaurant ? tr.restaurant.name : 'Unknown'}</span>
                            </div>
                            <span className="text-slate-900 font-black tracking-tight">
                              {formatCurrency(tr.total_revenue)}
                            </span>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-8 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                          <p className="text-slate-500 font-medium text-sm">No revenue data for this period.</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Column: Charts Section */}
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/60 lg:col-span-2 space-y-10">
                    <div>
                      <h2 className="text-lg font-extrabold mb-6 text-slate-800">Revenue Trendline</h2>
                      <div className="h-[280px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={analytics?.daily_trends || []}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis dataKey="date" tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 500}} tickMargin={12} axisLine={false} tickLine={false} />
                            <YAxis tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 500}} tickFormatter={(val) => `$${val}`} axisLine={false} tickLine={false} />
                            <Tooltip formatter={(value) => [formatCurrency(value), 'Revenue']} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontWeight: 'bold', color: '#1e293b' }} />
                            <Legend wrapperStyle={{ paddingTop: '20px' }} />
                            <Line type="monotone" dataKey="total_revenue" stroke="#3b82f6" name="Total Revenue" strokeWidth={4} dot={{ r: 5, fill: '#3b82f6', strokeWidth: 3, stroke: '#fff' }} activeDot={{ r: 7, strokeWidth: 0 }} />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    <div className="border-t border-slate-100 pt-8">
                      <h2 className="text-lg font-extrabold mb-6 text-slate-800">Order Volume</h2>
                      <div className="h-[280px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={analytics?.daily_trends || []}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis dataKey="date" tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 500}} tickMargin={12} axisLine={false} tickLine={false} />
                            <YAxis tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 500}} axisLine={false} tickLine={false} />
                            <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontWeight: 'bold', color: '#1e293b' }} />
                            <Legend wrapperStyle={{ paddingTop: '20px' }} />
                            <Bar dataKey="total_orders" fill="#6366f1" name="Total Orders" radius={[6, 6, 0, 0]} barSize={48} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ========================================== */}
            {/* TAB 2: ORDER HISTORY (RAW DATA)            */}
            {/* ========================================== */}
            {activeTab === "orders" && (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 overflow-hidden animate-in fade-in duration-500">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                  <div>
                    <h2 className="font-extrabold text-lg text-slate-800 flex items-center gap-2">
                      <ReceiptText className="w-5 h-5 text-indigo-500" /> Order Registry
                    </h2>
                    <p className="text-xs text-slate-500 mt-1 font-medium">Dynamically updated based on control panel filters.</p>
                  </div>
                  <span className="bg-indigo-50 text-indigo-700 border border-indigo-100 text-xs font-bold px-3 py-1.5 rounded-lg shadow-sm">
                    {filteredOrders.length} Records
                  </span>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50/50 border-b border-slate-200">
                        <th className="py-4 px-6 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">Order ID</th>
                        <th className="py-4 px-6 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">Restaurant</th>
                        <th className="py-4 px-6 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">Date & Time</th>
                        <th className="py-4 px-6 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredOrders.length > 0 ? (
                        filteredOrders.slice((currentPage - 1) * ordersPerPage, currentPage * ordersPerPage).map((order) => {
                          const rName = order.restaurant?.name || restaurants.find(r => r.id === order.restaurant_id)?.name || 'Unknown';
                          const d = new Date(order.order_time);
                          return (
                            <tr key={order.id} className="hover:bg-blue-50/30 transition-colors group">
                              <td className="py-4 px-6 text-sm text-slate-500 font-semibold group-hover:text-blue-600">#{order.id}</td>
                              <td className="py-4 px-6 text-sm font-bold text-slate-800">{rName}</td>
                              <td className="py-4 px-6 text-sm text-slate-600 font-medium">
                                {d.toLocaleDateString()} <span className="text-slate-400 ml-1 text-xs bg-slate-100 px-1.5 py-0.5 rounded">{d.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                              </td>
                              <td className="py-4 px-6 text-sm font-black text-emerald-600">
                                {formatCurrency(order.order_amount)}
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan="4" className="py-16 text-center">
                            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-slate-100 text-slate-400 mb-3">
                              <Filter className="w-6 h-6" />
                            </div>
                            <p className="text-slate-600 font-bold">No orders match these filters.</p>
                            <p className="text-sm text-slate-400 mt-1">Try adjusting the price, dates, or time range.</p>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                
                {/* Pagination Controls */}
                {filteredOrders.length > 0 && (
                  <div className="p-4 border-t border-slate-100 flex justify-between items-center text-sm">
                    <span className="text-slate-500 font-medium">
                      Showing {((currentPage - 1) * ordersPerPage) + 1} to {Math.min(currentPage * ordersPerPage, filteredOrders.length)} of {filteredOrders.length}
                    </span>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-600 font-bold hover:bg-slate-50 disabled:opacity-50 transition-all shadow-sm"
                      >
                        Previous
                      </button>
                      <button 
                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, Math.ceil(filteredOrders.length / ordersPerPage)))}
                        disabled={currentPage === Math.ceil(filteredOrders.length / ordersPerPage)}
                        className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-600 font-bold hover:bg-slate-50 disabled:opacity-50 transition-all shadow-sm"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default App;