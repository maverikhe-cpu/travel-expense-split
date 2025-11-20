// pages/travel/create/create.js
const app = getApp();

Page({
  data: {
    name: '',
    destination: '',
    startDate: '',
    endDate: '',
    budget: ''
  },

  onLoad() {
    // 设置默认日期为今天
    const today = new Date().toISOString().split('T')[0];
    this.setData({ startDate: today });
  },

  // 输入旅行团名称
  onNameInput(e) {
    this.setData({ name: e.detail.value });
  },

  // 输入目的地
  onDestinationInput(e) {
    this.setData({ destination: e.detail.value });
  },

  // 选择开始日期
  onStartDateChange(e) {
    this.setData({ startDate: e.detail.value });
  },

  // 选择结束日期
  onEndDateChange(e) {
    this.setData({ endDate: e.detail.value });
  },

  // 输入预算
  onBudgetInput(e) {
    this.setData({ budget: e.detail.value });
  },

  // 创建旅行团
  createTravel() {
    const { name, destination, startDate, endDate, budget } = this.data;
    const userInfo = app.globalData.userInfo;

    if (!name || !name.trim()) {
      wx.showToast({
        title: '请输入旅行团名称',
        icon: 'none'
      });
      return;
    }

    if (name.length > 30) {
      wx.showToast({
        title: '名称不能超过30个字符',
        icon: 'none'
      });
      return;
    }

    if (!userInfo) {
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      });
      return;
    }

    wx.showLoading({ title: '创建中...' });

    app.request('/travel/create', {
      method: 'POST',
      data: {
        name: name.trim(),
        destination: destination.trim(),
        start_date: startDate,
        end_date: endDate,
        budget: budget ? parseFloat(budget) : null,
        creator_id: userInfo.user_id
      },
      success: (res) => {
        wx.hideLoading();
        if (res.success) {
          wx.showToast({
            title: '创建成功',
            icon: 'success'
          });
          
          // 保存为当前旅行团
          app.globalData.currentTravel = {
            travel_id: res.data.travel_id,
            name: name.trim(),
            invite_code: res.data.invite_code
          };
          wx.setStorageSync('currentTravel', app.globalData.currentTravel);

          // 返回上一页
          setTimeout(() => {
            wx.navigateBack();
          }, 1500);
        } else {
          wx.showToast({
            title: res.message || '创建失败',
            icon: 'none'
          });
        }
      },
      fail: () => {
        wx.hideLoading();
      }
    });
  }
});

