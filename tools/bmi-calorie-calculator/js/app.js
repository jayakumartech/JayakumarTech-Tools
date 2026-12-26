(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  function calc(){
    const h = Math.max(100, Number($('height').value)||170);
    const w = Math.max(20, Number($('weight').value)||68);
    const a = Math.max(10, Number($('age').value)||28);
    const act = Number($('act').value)||1.2;
    const bmi = w / ((h/100) * (h/100));
    const cat = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal Weight' : bmi < 30 ? 'Overweight' : 'Obese';
    const bmr = $('gender').value === 'm' ? (10*w + 6.25*h - 5*a + 5) : (10*w + 6.25*h - 5*a - 161);
    const tdee = bmr * act;
    $('bmiOut').textContent = bmi.toFixed(1);
    $('catOut').textContent = cat;
    const pct = Math.max(3, Math.min(97, ((bmi - 15) / 25) * 100));
    $('pin').style.left = pct + '%';
    $('bmrOut').textContent = Math.round(bmr) + ' kcal';
    $('tdeeOut').textContent = Math.round(tdee) + ' kcal';
    $('lossOut').textContent = Math.round(tdee - 450) + ' kcal';
    $('waterOut').textContent = (w * 0.035).toFixed(1) + ' L';
  }
  ['gender','age','height','weight','act'].forEach(id => $(id).addEventListener('input', calc));
  calc();
})();
