// pages/bill/add/add.js
const app = getApp();

const SPLIT_TYPES = {
  EQUAL: 'equal',
  BY_HEAD: 'by_head',
  BY_SHARE: 'by_share',
  BY_CUSTOM: 'by_custom',
  SPECIFIC: 'specific'
};

const CATEGORIES = ['餐饮', '住宿', '交通', '门票', '购物', '其他'];

Page({
  data: {
    travelId: null,
    amount: '',
    category: '其他',
    categories: CATEGORIES,
    categoryIndex: 5,
    expenseDate: '',
    splitType: SPLIT_TYPES.EQUAL,
    participants: [],
    members: [],
    note: '',
    receipts: []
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
    this.loadMembers();
    
    // 设置默认日期为今天
    const today = new Date().toISOString().split('T')[0];
    this.setData({ expenseDate: today });
  },

  // 加载成员列表
  loadMembers() {
    const { travelId } = this.data;
    app.request(`/travel/${travelId}`, {
      success: (res) => {
        if (res.success && res.data.members) {
          const members = res.data.members.map(m => ({
            user_id: m.user_id,
            nickname: m.nickname || m.member_nickname,
            avatar: m.avatar,
            selected: true,
            share: 1
          }));
          this.setData({ members, participants: members });
        }
      }
    });
  },

  // 输入金额
  onAmountInput(e) {
    this.setData({ amount: e.detail.value });
  },

  // 选择分类
  onCategoryChange(e) {
    const index = e.detail.value;
    const category = CATEGORIES[index];
    this.setData({ category, categoryIndex: index });
  },

  // 选择日期
  onDateChange(e) {
    this.setData({ expenseDate: e.detail.value });
  },

  // 选择分摊方式
  onSplitTypeChange(e) {
    const splitType = e.detail.value;
    this.setData({ splitType });
  },

  // 切换成员选择
  toggleParticipant(e) {
    const index = e.currentTarget.dataset.index;
    const participants = this.data.participants;
    participants[index].selected = !participants[index].selected;
    this.setData({ participants });
  },

  // 上传小票
  uploadReceipt() {
    const { receipts } = this.data;
    if (receipts.length >= 3) {
      wx.showToast({
        title: '最多上传3张',
        icon: 'none'
      });
      return;
    }

    wx.chooseImage({
      count: 3 - receipts.length,
      success: (res) => {
        const tempFiles = res.tempFilePaths;
        // 这里应该上传到服务器，暂时使用本地路径
        this.setData({
          receipts: [...receipts, ...tempFiles]
        });
      }
    });
  },

  // 删除小票
  removeReceipt(e) {
    const index = e.currentTarget.dataset.index;
    const receipts = this.data.receipts;
    receipts.splice(index, 1);
    this.setData({ receipts });
  },

  // 输入备注
  onNoteInput(e) {
    this.setData({ note: e.detail.value });
  },

  // 提交账单
  submitBill() {
    const { travelId, amount, category, expenseDate, splitType, participants, note, receipts } = this.data;
    const userInfo = app.globalData.userInfo;

    if (!amount || parseFloat(amount) <= 0) {
      wx.showToast({
        title: '请输入有效金额',
        icon: 'none'
      });
      return;
    }

    const selectedParticipants = participants.filter(p => p.selected);
    if (selectedParticipants.length === 0) {
      wx.showToast({
        title: '请选择参与成员',
        icon: 'none'
      });
      return;
    }

    wx.showLoading({ title: '提交中...' });

    // 准备表单数据
    const formData = {
      travel_id: travelId,
      amount: parseFloat(amount),
      category,
      payer_id: userInfo.user_id,
      expense_date: expenseDate,
      split_type: splitType,
      participants: JSON.stringify(selectedParticipants),
      note: note.trim()
    };

    // 如果有图片，需要上传
    if (receipts.length > 0) {
      // 这里应该先上传图片，获取URL后再提交账单
      // 简化处理：直接提交，图片上传功能需要后端支持
      this.doSubmit(formData);
    } else {
      this.doSubmit(formData);
    }
  },

  doSubmit(formData) {
    app.request('/bill/create', {
      method: 'POST',
      data: formData,
      success: (res) => {
        wx.hideLoading();
        if (res.success) {
          wx.showToast({
            title: '添加成功',
            icon: 'success'
          });
          setTimeout(() => {
            wx.navigateBack();
          }, 1500);
        } else {
          wx.showToast({
            title: res.message || '添加失败',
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

