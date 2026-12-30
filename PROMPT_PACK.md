# 2027 丁未羊年「绒福小羊」AI 精绘提示词包（可选换图升级）

当前项目已内置一套 100% 角色统一、真透明底的高清毛毡潮玩风视觉全家桶。如果你后续希望用 **即梦（Jimeng）/ Midjourney / Nano Banana / 可灵** 生成写实羊毛毡微距摄影版或图生视频动态封面，可以直接复制下方提示词，成图放入 `assets-pack/raw/` 后运行 `python scripts/build_wechat_pack.py` 一键适配微信规范并同步到网页。

---

## 1. 微信红包封面主图（比例 3:4，保存为 `assets-pack/raw/cover.png`）
**英文提示词（Midjourney / Nano Banana）：**
> Designer blind-box vinyl figurine combined with ultra-tactile handmade needle-felted wool texture, macro studio photography. An irresistibly cute chibi 2027 Year of the Sheep fortune lamb seated in the lower-center third of the frame (keep the upper 25% clean uncluttered deep crimson gradient for UI headroom). Fluffy creamy-ivory curly felted wool fleece, matte vinyl doll face with glossy dark brown eyes and warm starlight catchlights, rosy blush cheeks, tiny curved pearlescent champagne-gold horns, drooping ears with soft peach lining. Wearing a festive crimson quilted Chinese Tang vest with fluffy white wool trim, delicate gold cloud embroidery, and a tiny shiny brass bell on a red braided cord. Hugging a plump glossy golden Chinese ingot (yuanbao). Rich lacquer-crimson festive studio backdrop, soft warm amber bokeh, two small glowing vermilion silk lanterns near upper-left and upper-right edges, lucky tangerines and gold coins beside a red velvet cushion. Warm cozy lighting, ultra detailed wool fibers, no text, no letters, no watermark --ar 3:4 --v 6.1

**中文提示词（即梦 / 豆包）：**
> 潮玩盲盒手办与手工羊毛毡结合的微距摄影质感，2027 羊年招财小羊坐在画面中下方（顶部留出 25% 干净温暖的朱红渐变留白适配红包界面）。奶白色蓬松卷曲羊毛毡身体与头顶云朵卷毛，细腻哑光搪胶娃娃脸，圆润透亮深棕色大眼睛带高光，软糯粉嫩腮红，小巧香槟金珠光弯曲羊角，垂耳内侧浅蜜桃粉。身穿正红中式锦缎唐装小马甲配白绒毛领与金色祥云刺绣，颈挂红绳小铜铃，双蹄抱着圆滚滚亮面金元宝。背景为高级暖调漆器朱红，柔和暖金色光斑虚化，左右上角轻悬迷你红灯笼，底部红丝绒坐垫旁散落砂糖橘与铜钱，温暖治愈高级感，无任何文字水印，3:4 竖版。

---

## 2. 微信状态图 / 手机锁屏壁纸（比例 9:16，保存为 `assets-pack/raw/wallpaper.png`）
> Same handmade needle-felted blind-box fortune lamb mascot in crimson Tang vest hugging a golden ingot on a red velvet cushion, 9:16 vertical composition, generous clean airy warm crimson-amber bokeh sky in the upper 38% for lock screen clock and WeChat status text, two glowing red silk lanterns at upper edges, floating golden cloud wisps and lucky tangerines at bottom, ultra cozy tactile wool fiber macro lighting, no text, no watermark --ar 9:16

---

## 3. 4 款动态表情包图生视频脚本（即梦 / 可灵 2~3 秒循环）
使用上面同一张小羊作为角色参考图（--cref / 主体参考），分别生成 1:1 纯白/暖米底动作图，再导入图生视频生成 2.5 秒循环动作并导出 GIF（<= 500KB）：
1. **喜气洋洋（拱手拜年）**：小羊双蹄在胸前作揖轻摇，开心眯眼弯弯笑，耳朵轻晃，周围飘落金色星光。
2. **羊年暴富（抱金元宝）**：小羊兴奋原地轻跳，双手把闪亮金元宝举高再抱紧，星星眼闪耀，小金币从上方落过。
3. **岁岁平安（提灯看烟花）**：小羊一手提着微光小灯笼轻晃，另一手挥手欢呼，身后绽放温暖金色小烟花。
4. **拆开好运（微信蓝包彩蛋）**：精致宝蓝色丝带礼盒轻晃两下，盒盖弹开彩带四散，招财小羊从礼盒里开心蹦出来挥手。
