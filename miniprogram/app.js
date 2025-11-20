// app.js
App({
  globalData: {
    userInfo: null,
    currentTravel: null,
    baseUrl: 'http://localhost:3000/api' // 修改为你的后端地址
  },

  onLaunch() {
    // 检查登录状态
    this.checkLogin();
  },

  // 检查登录状态
  checkLogin() {
    const userInfo = wx.getStorageSync('userInfo');
    if (userInfo) {
      this.globalData.userInfo = userInfo;
    } else {
      // 未登录，跳转到登录页或获取微信授权
      this.login();
    }
  },

  // 微信登录
  login() {
    wx.login({
      success: (res) => {
        if (res.code) {
          // 获取用户信息
          wx.getUserProfile({
            desc: '用于完善用户资料',
            success: (userRes) => {
              // 调用后端登录接口
              this.request('/user/login', {
                method: 'POST',
                data: {
                  openid: res.code, // 实际应该用code换取openid
                  nickname: userRes.userInfo.nickName,
                  avatar: userRes.userInfo.avatarUrl
                },
                success: (data) => {
                  if (data.success) {
                    this.globalData.userInfo = data.data;
                    wx.setStorageSync('userInfo', data.data);
                  }
                }
              });
            },
            fail: () => {
              console.log('用户拒绝授权');
            }
          });
        }
      }
    });
  },

  // 统一请求方法
  request(url, options = {}) {
    const { method = 'GET', data = {}, success, fail } = options;
    const baseUrl = this.globalData.baseUrl;

    wx.request({
      url: baseUrl + url,
      method: method,
      data: data,
      header: {
        'content-type': 'application/json'
      },
      success: (res) => {
        if (res.statusCode === 200) {
          success && success(res.data);
        } else {
          fail && fail(res);
          wx.showToast({
            title: '请求失败',
            icon: 'none'
          });
        }
      },
      fail: (err) => {
        fail && fail(err);
        wx.showToast({
          title: '网络错误',
          icon: 'none'
        });
      }
    });
  }
});

