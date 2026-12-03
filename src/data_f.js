'use strict';
/* basic formula sheets per topic; keys link to arrows/dims in the drawings (space separated = several keys) */
const FORCES='mg mg1 mg2 N N1 N2 T TA TB f f1 f2 F';
const FORM={
ball:[
 ['תנועה אופקית: מהירות קבועה',EQ(`${K('x d','x')} = ${K('vx','v<sub>x</sub>')}·t &emsp; ${K('vx','v<sub>x</sub>')} = v₀·cos ${K('al th','α')}`)],
 ['תנועה אנכית: תאוצה g כלפי מטה',EQ(`${K('vy','v<sub>y</sub>')} = v₀·sin α − ${K('a mg','g')}·t`,`${K('drop cross','y')} = ${K('h hh','h')} + v₀·sin α·t − ½·g·t²`)],
 ['נפילה חופשית (v₀ אנכי = 0)',EQ(`t = ${sq('2·'+K('h hh','h')+' / g')} &emsp; ${K('vy','v<sub>y</sub>')} = g·t`)],
 ['גודל וכיוון המהירות',EQ(`${K('v','v')} = ${sq(K('vx','v<sub>x</sub>')+'² + '+K('vy','v<sub>y</sub>')+'²')} &emsp; tan φ = ${fr(K('vy','v<sub>y</sub>'),K('vx','v<sub>x</sub>'))}`)],
 ['שיא המסלול: v<sub>y</sub> = 0',EQ(`t<sub>שיא</sub> = ${fr('v<sub>y0</sub>','g')} &emsp; ${K('H','H')} = ${fr('v<sub>y0</sub>²','2g')}`)]],
newton:[
 ['חוק שני של ניוטון',EQ(`${K(FORCES,'ΣF')} = m·${K('a a1 a2','a')}`)],
 ['כוח הכובד',EQ(`${K('mg mg1 mg2','W')} = m·g &emsp; (g = 10 m/s²)`)],
 ['מישור משופע בזווית α',EQ(`לאורך המישור: &nbsp; ${K('mg mg1 mg2','mg')}·sin ${K('al','α')} &emsp; ניצב: &nbsp; ${K('N N1 N2','N')} = mg·cos α`)],
 ['חיכוך קינטי',EQ(`${K('f f1 f2','f')} = μ·${K('N N1 N2','N')} &emsp; (מנוגד לכיוון התנועה)`)],
 ['גופים קשורים בחוט',EQ(`אותה תאוצה לכולם &emsp; ${K('T','T')} אחת לאורך החוט`,`אטווד: &nbsp; a = ${fr('(m₁ − m₂)·g','m₁ + m₂')}`)]],
circ:[
 ['תאוצה צנטריפטלית',EQ(`${K('aR','a<sub>R</sub>')} = ${fr('v²','R')} = ω²·${K('R','R')} = 4π²f²·R`)],
 ['חוק שני בכיוון הרדיאלי',EQ(`${K(FORCES,'ΣF<sub>R</sub>')} = m·${K('aR','a<sub>R</sub>')}`)],
 ['תדירות, זמן מחזור, מהירות זוויתית',EQ(`ω = 2πf = ${fr('2π','T')} &emsp; v = ω·R`)],
 ['מטוטלת קונית',EQ(`${K('T TA','T')}·cos ${K('al','α')} = ${K('mg','mg')} &emsp; ${K('T TA','T')}·sin α = m·${K('aR','a<sub>R</sub>')}`)],
 ['כביש מוגבה בלי חיכוך',EQ(`tan ${K('al','θ')} = ${fr('v²','g·R')}`)]],
mom:[
 ['תנע',EQ(`p = m·${K('v u V uB uC','v')} &emsp; (וקטור, בכיוון המהירות)`)],
 ['שימור תנע (מערכת סגורה)',EQ(`Σp<sub>לפני</sub> = Σp<sub>אחרי</sub>`,`m₁·v₁ + m₂·v₂ = m₁·${K('uB','v₁′')} + m₂·${K('uC','v₂′')}`)],
 ['התנגשות פלסטית (נדבקים)',EQ(`m₁·${K('v','v₁')} + m₂·v₂ = (m₁ + m₂)·${K('V u','V')}`)],
 ['התנגשות אלסטית',EQ(`E<sub>k</sub> נשמרת &emsp; v₁ − v₂ = −(${K('uB','v₁′')} − ${K('uC','v₂′')})`)],
 ['אנרגיה קינטית ומתקף',EQ(`E<sub>k</sub> = ½·m·v² &emsp; I = F·Δt = Δp`)]]
};
