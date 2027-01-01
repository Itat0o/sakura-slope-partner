const Letter=(()=>{function seasons(result, ideal) {
    const c = result.c, d = c.dims, t = new Set(c.canonTags);
    const spring = d.directness >= 7
      ? `${c.name}不会让初遇停留在尴尬的试探里，往往用一个直白自然的邀约或玩笑迅速拉近距离，让你原本紧绷的防备不知不觉松弛下来。`
      : t.has('tsundere')
      ? `起初${c.name}多半会维持一点嘴硬或矜持的距离感，却总在你没注意的角落提前替你备好需要的东西，破冰藏在口是心非的细节里。`
      : `${c.name}习惯用安静不打扰的方式靠近你，从一次顺路的同行或共同打磨的小事开始，在舒服的沉默里建立起最初的默契。`;

    const summer = d.playfulness >= 7
      ? `熟悉之后，两人之间会多出许多只有彼此懂的冷幽默与小捉弄；在旁人面前不动声色，私下交换眼神时却满是偏爱。`
      : d.warmth >= 7.5
      ? `升温的过程像晒透阳光的午后，${c.name}会记住你随口提过的口味与习惯，用日复一日温和坚定的照顾让你确认自己正被珍视。`
      : `暧昧期的心动往往发生在深夜并肩专注或独处交谈的时刻，不靠密集的情话轰炸，却在某个眼神交汇的瞬间彻底笃定心意。`;

    const autumn = d.intellect >= 7.5
      ? `遇到分歧或现实低谷时，${c.name}不会用情绪绑架你，而是冷静帮你将混乱的难题拆解清楚，既给足你独立空间，又稳稳替你托底。`
      : t.has('battle_partner') || d.dominance >= 7
      ? `真正撞上风浪与挫折的时刻，${c.name}反而是最可靠的行动派——不多说漂亮话，直接站在你身侧陪你一起把难关扛过去。`
      : `哪怕偶尔产生小别扭，只要给彼此一点台阶与坦诚沟通的夜晚，${c.name}很快就会心软下来，用笨拙却真诚的举动修复温度。`;

    const winter = d.domestic >= 7.5
      ? `步入长久关系后，你们会把平凡的三餐四季过得极有滋味——下班路上的顺手买菜、雨天窝着看番，越久越觉得离不开彼此。`
      : `岁月拉长之后，你们依然像最合拍的旅伴与知己，既共享同一个温暖的归处，也永远支持对方去奔赴更辽阔的舞台与远方。`;

    return [
      {season:'🌸 初识 · 破冰瞬间', text:spring},
      {season:'🎐 升温 · 暧昧讯号', text:summer},
      {season:'🍁 磨合 · 低谷支撑', text:autumn},
      {season:'❄️ 笃定 · 长久日常', text:winter}
    ];
  }

  function guide(result) {
    const c = result.c, d = c.dims, t = new Set(c.canonTags);
    const dos = [];
    const donts = [];

    if (t.has('tsundere')) {
      dos.push('看穿 TA 嘴硬背后的关心时，顺着台阶温柔收下好意，别当众拆穿让 TA 下不来台。');
      donts.push('把 TA 口头上的逞强当成冷漠而赌气疏远，这会让 TA 陷入笨拙的内耗。');
    }
    if (t.has('creative_partner') || d.passion >= 7.5) {
      dos.push('认真倾听 TA 正在投入的作品或目标，给出具体走心的反馈远比敷衍夸奖更能打动 TA。');
    }
    if (t.has('deadpan_tease') || t.has('playful')) {
      dos.push('接住 TA 一本正经的冷幽默与小调侃，轻松有趣的互怼是你们最好的升温催化剂。');
    }
    if (t.has('homemaker') || d.domestic >= 8) {
      dos.push('珍惜一起做饭、逛超市与布置小空间的日常仪式感，记得对 TA 的细心照料说声谢谢。');
    }
    if (t.has('introvert') || t.has('shy') || d.energy <= 4.5) {
      dos.push('给足安静独处与慢热表达的耐心，等 TA 准备好开口时做最温柔的倾听者。');
      donts.push('在人多嘈杂的场合强迫 TA 即兴表态，或用过于密集的社交消耗 TA 的电量。');
    }
    if (t.has('independent') || t.has('cool_beauty') || d.intellect >= 8) {
      dos.push('遇到重要决定时坚持有商有量的对等沟通，尊重彼此独立的判断与精神空间。');
      donts.push('打着“为你好”的旗号替 TA 包办决定，或用毫无逻辑的情绪试探去消耗信任。');
    }
    if (dos.length < 3) {
      dos.push(`多留意《${c.anime}》里 TA 最珍视的信念与小习惯，在平淡日子里给出坚定的双向偏爱。`);
    }
    if (dos.length < 3) {
      dos.push('有心事与疲惫时坦率向 TA 敞开心扉，被你信赖与需要会让 TA 格外有安全感。');
    }
    if (dos.length < 3) {
      dos.push('在重要纪念日或换季时留一份不张扬却用心的惊喜，把并肩走过的点滴妥帖收好。');
    }
    if (donts.length < 2) {
      donts.push('长时间的冷暴力、敷衍失联，或将 TA 默默付出的体贴视作理所当然。');
    }
    if (donts.length < 2) {
      donts.push('在关键选择上含糊其辞、摇摆不定，缺乏真诚坦率的正面回应。');
    }

    return {dos: dos.slice(0,3), donts: donts.slice(0,2)};
  }

  return {seasons,guide};})();