// pages/profile/profile.js
const app = getApp();

Page({
  data: {
    userInfo: null,
    travels: []
  },

  onLoad() {
    this.loadUserInfo();
    this.loadTravels();
  },

  onShow() {
    this.loadTravels();
  },

  // 加载用户信息
  loadUserInfo() {
    const userInfo = app.globalData.userInfo || wx.getStorageSync('userInfo');
    this.setData({ userInfo });
  },

  // 加载旅行团列表
  loadTravels() {
    const userInfo = app.globalData.userInfo || wx.getStorageSync('userInfo');
    if (!userInfo) return;

    app.request(`/travel/user/${userInfo.user_id}`, {
      success: (res) => {
        if (res.success) {
          this.setData({ travels: res.data });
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
      wx.switchTab({
        url: '/pages/index/index'
      });
    }, 1500);
  },

  // 查看旅行团详情
  viewTravelDetail(e) {
    const travelId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/travel/detail/detail?travel_id=${travelId}`
    });
  }
});

