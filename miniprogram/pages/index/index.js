// pages/index/index.js
const app = getApp();

Page({
  data: {
    userInfo: null,
    currentTravel: null,
    dashboard: {
      receivable: 0,
      payable: 0,
      details: []
    },
    recentBills: []
  },

  onLoad() {
    this.loadUserInfo();
    this.loadCurrentTravel();
  },

  onShow() {
    this.loadDashboard();
    this.loadRecentBills();
  },

  onPullDownRefresh() {
    this.loadDashboard();
    this.loadRecentBills();
    setTimeout(() => {
      wx.stopPullDownRefresh();
    }, 1000);
  },

  // 加载用户信息
  loadUserInfo() {
    const userInfo = app.globalData.userInfo || wx.getStorageSync('userInfo');
    this.setData({ userInfo });
  },

  // 加载当前旅行团
  loadCurrentTravel() {
    const currentTravel = app.globalData.currentTravel || wx.getStorageSync('currentTravel');
    if (currentTravel) {
      this.setData({ currentTravel });
    } else {
      // 没有当前旅行团，跳转到列表页
      wx.switchTab({
        url: '/pages/profile/profile'
      });
    }
  },

  // 加载债务看板
  loadDashboard() {
    const { currentTravel, userInfo } = this.data;
    if (!currentTravel || !userInfo) return;

    app.request(`/settlement/dashboard/${currentTravel.travel_id}/${userInfo.user_id}`, {
      success: (res) => {
        if (res.success) {
          this.setData({ dashboard: res.data });
        }
      }
    });
  },

  // 加载最近账单
  loadRecentBills() {
    const { currentTravel } = this.data;
    if (!currentTravel) return;

    app.request(`/bill/travel/${currentTravel.travel_id}`, {
      success: (res) => {
        if (res.success) {
          this.setData({
            recentBills: res.data.slice(0, 5) // 只显示最近5条
          });
        }
      }
    });
  },

  // 创建旅行团
  createTravel() {
    wx.navigateTo({
      url: '/pages/travel/create/create'
    });
  },

  // 添加账单
  addBill() {
    if (!this.data.currentTravel) {
      wx.showToast({
        title: '请先选择旅行团',
        icon: 'none'
      });
      return;
    }
    wx.navigateTo({
      url: '/pages/bill/add/add?travel_id=' + this.data.currentTravel.travel_id
    });
  },

  // 查看账单详情
  viewBillDetail(e) {
    const billId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/bill/list/list?bill_id=${billId}`
    });
  },

  // 查看结算详情
  viewSettlement() {
    wx.switchTab({
      url: '/pages/settlement/settlement'
    });
  },

  // 切换旅行团
  switchTravel() {
    wx.navigateTo({
      url: '/pages/travel/list/list'
    });
  },

  // 查看全部账单
  viewAllBills() {
    if (!this.data.currentTravel) {
      wx.showToast({
        title: '请先选择旅行团',
        icon: 'none'
      });
      return;
    }
    wx.switchTab({
      url: '/pages/bill/list/list'
    });
  }
});

