export default defineAppConfig({
    pages: [
        'pages/index/index',
        'pages/add/index',
        'pages/category-add/index',
        'pages/stats/index',
        'pages/settings/index'
    ],
    window: {
        backgroundTextStyle: 'light',
        navigationBarBackgroundColor: '#fff',
        navigationBarTitleText: '记账本',
        navigationBarTextStyle: 'black'
    },
    tabBar: {
        color: "#999999",
        selectedColor: "#2196F3",
        backgroundColor: "#ffffff",
        borderStyle: "black",
        list: [
            {
                pagePath: "pages/index/index",
                text: "明细",
                iconPath: "assets/tabbar/detail.png",
                selectedIconPath: "assets/tabbar/detail-active.png"
            },
            {
                pagePath: "pages/stats/index",
                text: "统计",
                iconPath: "assets/tabbar/stats.png",
                selectedIconPath: "assets/tabbar/stats-active.png"
            },
            {
                pagePath: "pages/settings/index",
                text: "设置",
                iconPath: "assets/tabbar/settings.png",
                selectedIconPath: "assets/tabbar/settings-active.png"
            }
        ]
    }
})
