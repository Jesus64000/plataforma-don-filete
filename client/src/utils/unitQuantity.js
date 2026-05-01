export const normalizeUnitType = (unitType) => {
    const normalized = String(unitType || 'KG').trim().toUpperCase();

    if (normalized === 'UNIT' || normalized === 'UNIDAD') return 'UNIT';
    if (normalized === 'BULTO') return 'BULTO';
    return 'KG';
};

export const getUnitStep = (unitType) => {
    return normalizeUnitType(unitType) === 'KG' ? 0.5 : 1;
};

export const getUnitMinimum = (unitType) => {
    return normalizeUnitType(unitType) === 'KG' ? 0.5 : 1;
};

export const getUnitLabel = (unitType) => {
    switch (normalizeUnitType(unitType)) {
        case 'KG':
            return 'kg';
        case 'BULTO':
            return 'bulto';
        default:
            return 'unidad';
    }
};

export const formatUnitQuantity = (quantity, unitType) => {
    const normalizedUnit = normalizeUnitType(unitType);
    const value = Number(quantity) || 0;

    if (normalizedUnit === 'KG') {
        return Number.isInteger(value) ? value.toFixed(0) : value.toFixed(1);
    }

    return Number.isInteger(value) ? String(value) : value.toFixed(0);
};

export const clampQuantityByUnit = (quantity, unitType) => {
    const normalizedUnit = normalizeUnitType(unitType);
    const step = getUnitStep(normalizedUnit);
    const min = getUnitMinimum(normalizedUnit);
    const value = Number(quantity) || min;

    const snapped = Math.round(value / step) * step;
    const clamped = Math.max(min, snapped);

    return normalizedUnit === 'KG'
        ? Number(clamped.toFixed(2))
        : Math.round(clamped);
};
