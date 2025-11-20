// pages/travel/detail/detail.js
const app = getApp();

Page({
  data: {
    travelId: null,
    travel: null,
    members: [],
    inviteCode: ''
  },

  onLoad(options) {
    const travelId = options.travel_id;
    if (!travelId) {
      wx.showToast({
        title: '参数错误',
        icon: 'none'
      });
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
      return;
    }

    this.setData({ travelId });
    this.loadTravelDetail();
  },

  // 加载旅行团详情
  loadTravelDetail() {
    const { travelId } = this.data;
    app.request(`/travel/${travelId}`, {
      success: (res) => {
        if (res.success) {
          this.setData({
            travel: res.data,
            members: res.data.members || [],
            inviteCode: res.data.invite_code
          });
        }
      }
    });
  },

  // 分享邀请
  onShareAppMessage() {
    return {
      title: `邀请你加入旅行团：${this.data.travel.name}`,
      path: `/pages/travel/detail/detail?travel_id=${this.data.travelId}&invite_code=${this.data.inviteCode}`
    };
  },

  // 复制邀请码
  copyInviteCode() {
    wx.setClipboardData({
      data: this.data.inviteCode,
      success: () => {
        wx.showToast({
          title: '邀请码已复制',
          icon: 'success'
        });
      }
    });
  }
});

