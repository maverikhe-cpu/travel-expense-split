// pages/bill/list/list.js
const app = getApp();

Page({
  data: {
    travelId: null,
    bills: [],
    filters: {
      startDate: '',
      endDate: '',
      category: '',
      payerId: ''
    }
  },

  onLoad(options) {
    const travelId = options.travel_id || (app.globalData.currentTravel && app.globalData.currentTravel.travel_id);
    if (travelId) {
      this.setData({ travelId });
      this.loadBills();
    } else {
      // 尝试从存储中获取
      const currentTravel = wx.getStorageSync('currentTravel');
      if (currentTravel && currentTravel.travel_id) {
        this.setData({ travelId: currentTravel.travel_id });
        this.loadBills();
      }
    }
  },

  onShow() {
    const travelId = this.data.travelId || (app.globalData.currentTravel && app.globalData.currentTravel.travel_id);
    if (travelId && travelId !== this.data.travelId) {
      this.setData({ travelId });
    }
    if (this.data.travelId) {
      this.loadBills();
    }
  },

  onPullDownRefresh() {
    this.loadBills();
    setTimeout(() => {
      wx.stopPullDownRefresh();
    }, 1000);
  },

  // 加载账单列表
  loadBills() {
    const { travelId, filters } = this.data;
    if (!travelId) return;

    let url = `/bill/travel/${travelId}?`;
    if (filters.startDate) url += `start_date=${filters.startDate}&`;
    if (filters.endDate) url += `end_date=${filters.endDate}&`;
    if (filters.category) url += `category=${filters.category}&`;
    if (filters.payerId) url += `payer_id=${filters.payerId}&`;

    app.request(url, {
      success: (res) => {
        if (res.success) {
          this.setData({ bills: res.data });
        }
      }
    });
  },

  // 查看账单详情
  viewBillDetail(e) {
    const billId = e.currentTarget.dataset.id;
    // 可以跳转到详情页
    console.log('查看账单:', billId);
  },

  // 添加账单
  addBill() {
    const { travelId } = this.data;
    if (!travelId) {
      wx.showToast({
        title: '请先选择旅行团',
        icon: 'none'
      });
      return;
    }
    wx.navigateTo({
      url: `/pages/bill/add/add?travel_id=${travelId}`
    });
  }
});

