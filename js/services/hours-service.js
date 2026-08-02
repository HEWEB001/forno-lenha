/**
 * Serviço de verificação de horário de funcionamento.
 */
const HoursService = (() => {
  const DAY_KEYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

  function getDayKey(date = new Date()) {
    return DAY_KEYS[date.getDay()];
  }

  function parseTime(timeStr) {
    const [h, m] = timeStr.split(':').map(Number);
    return h * 60 + m;
  }

  function isHoliday(date, holidays) {
    if (!holidays || !holidays.length) return false;
    const dateStr = date.toISOString().split('T')[0];
    return holidays.some((h) => h.date === dateStr);
  }

  function isDayOpen(date, hours) {
    const dayKey = getDayKey(date);
    if (!hours.days[dayKey]) return false;
    if (isHoliday(date, hours.holidays)) return false;
    return true;
  }

  function isWithinPeriods(now, periods) {
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    return periods.some((period) => {
      let start = parseTime(period.start);
      let end = parseTime(period.end);

      if (end === 0) end = 24 * 60;

      if (end < start) {
        return currentMinutes >= start || currentMinutes < end;
      }
      return currentMinutes >= start && currentMinutes < end;
    });
  }

  function isOpenNow(data) {
    const now = new Date();
    const hours = data.hours;

    if (!isDayOpen(now, hours)) return false;
    return isWithinPeriods(now, hours.periods);
  }

  function getDayStatus(data) {
    const hours = data.hours;
    const status = {};

    DAY_KEYS.forEach((key) => {
      if (key === 'sunday') return;
    });

    Object.keys(hours.days).forEach((key) => {
      status[key] = {
        open: hours.days[key],
        label: hours.dayLabels[key],
      };
    });

    return status;
  }

  function formatPeriods(periods) {
    return periods.map((p) => `${p.start} às ${p.end === '00:00' ? '00:00' : p.end}`).join(' e ');
  }

  function getClosedMessage(data) {
    const periods = formatPeriods(data.hours.periods);
    return data.texts.deliveryClosedMessage || `Pedidos fechados. Horário: ${periods}. Terça-feira fechado.`;
  }

  function getNextOpenTime(data) {
    const now = new Date();
    for (let i = 0; i < 8; i++) {
      const checkDate = new Date(now);
      checkDate.setDate(checkDate.getDate() + i);
      if (isDayOpen(checkDate, data.hours)) {
        if (i === 0 && isWithinPeriods(now, data.hours.periods)) {
          return null;
        }
        const dayLabel = data.hours.dayLabels[getDayKey(checkDate)];
        return dayLabel;
      }
    }
    return null;
  }

  return {
    getDayKey,
    isDayOpen,
    isOpenNow,
    isWithinPeriods,
    getDayStatus,
    formatPeriods,
    getClosedMessage,
    getNextOpenTime,
    isHoliday,
    DAY_KEYS,
  };
})();
