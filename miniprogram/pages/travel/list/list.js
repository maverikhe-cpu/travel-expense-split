// pages/travel/list/list.js
const app = getApp();

Page({
  data: {
    travels: []
  },

  onLoad() {
    this.loadTravels();
  },

  onShow() {
    this.loadTravels();
  },

  // 加载旅行团列表
  loadTravels() {
    const userInfo = app.globalData.userInfo || wx.getStorageSync('userInfo');
    if (!userInfo) {
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      });
      return;
    }

    app.request(`/travel/user/${userInfo.user_id}`, {
      success: (res) => {
        if (res.success) {
          this.setData({ travels: res.data });
        }
      }
    });
  },

  // 选择旅行团
  selectTravel(e) {
    const travel = e.currentTarget.dataset.travel;
    app.globalData.currentTravel = travel;
    wx.setStorageSync('currentTravel', travel);
    
    wx.showToast({
      title: '已切换',
      icon: 'success'
    });
    
    setTimeout(() => {
      wx.navigateBack();
    }, 1500);
  },

  // 创建旅行团
  createTravel() {
    wx.navigateTo({
      url: '/pages/travel/create/create'
    });
  }
});

