// pages/settlement/settlement.js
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
    optimizePlan: {
      transactions: [],
      total_count: 0
    }
  },

  onLoad() {
    this.loadCurrentTravel();
  },

  onShow() {
    this.loadDashboard();
    this.loadOptimizePlan();
  },

  onPullDownRefresh() {
    this.loadDashboard();
    this.loadOptimizePlan();
    setTimeout(() => {
      wx.stopPullDownRefresh();
    }, 1000);
  },

  // 加载当前旅行团
  loadCurrentTravel() {
    const currentTravel = app.globalData.currentTravel || wx.getStorageSync('currentTravel');
    const userInfo = app.globalData.userInfo || wx.getStorageSync('userInfo');
    if (!currentTravel) {
      wx.showToast({
        title: '请先选择旅行团',
        icon: 'none'
      });
      setTimeout(() => {
        wx.switchTab({
          url: '/pages/index/index'
        });
      }, 1500);
      return;
    }
    this.setData({ currentTravel, userInfo });
  },

  // 加载债务看板
  loadDashboard() {
    const { currentTravel } = this.data;
    const userInfo = app.globalData.userInfo;
    if (!currentTravel || !userInfo) return;

    app.request(`/settlement/dashboard/${currentTravel.travel_id}/${userInfo.user_id}`, {
      success: (res) => {
        if (res.success) {
          this.setData({ dashboard: res.data });
        }
      }
    });
  },

  // 加载最优结算方案
  loadOptimizePlan() {
    const { currentTravel } = this.data;
    if (!currentTravel) return;

    app.request(`/settlement/optimize/${currentTravel.travel_id}`, {
      success: (res) => {
        if (res.success) {
          this.setData({ optimizePlan: res.data });
        }
      }
    });
  },

  // 标记还款
  markRepay(e) {
    const { from, to, amount } = e.currentTarget.dataset;
    const { currentTravel } = this.data;
    const userInfo = app.globalData.userInfo;

    if (from !== userInfo.user_id) {
      wx.showToast({
        title: '只能标记自己的还款',
        icon: 'none'
      });
      return;
    }

    wx.showModal({
      title: '标记还款',
      content: `确认向 ${to.nickname} 还款 ¥${amount.toFixed(2)}？`,
      success: (res) => {
        if (res.confirm) {
          app.request('/settlement/repay', {
            method: 'POST',
            data: {
              travel_id: currentTravel.travel_id,
              from_user_id: from,
              to_user_id: to.user_id,
              amount: amount,
              note: ''
            },
            success: (result) => {
              if (result.success) {
                wx.showToast({
                  title: '标记成功',
                  icon: 'success'
                });
                this.loadDashboard();
                this.loadOptimizePlan();
              }
            }
          });
        }
      }
    });
  }
});

