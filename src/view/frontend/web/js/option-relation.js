/**
 * Enables, disables and hides the values of custom options depending on the selected values.
 *
 * @author      Andreas Knollmann
 * @copyright   Copyright (c) 2014-2026 Softwareentwicklung Andreas Knollmann
 * @license     http://www.opensource.org/licenses/mit-license.php MIT
 */
(function () {
    'use strict';

    const ALLOW = 1,
        PROHIBIT = 2,
        ALLOW_HIDE = 3,
        PROHIBIT_HIDE = 4,
        wrapper = document.querySelector('#product-options-wrapper'),
        data = document.querySelector('[data-option-relations]'),
        config = data ? JSON.parse(data.dataset.optionRelations) : {};
    let isUpdating = false;

    if (!wrapper || !data) {
        return;
    }

    /**
     * Returns the ID of the custom option of a field.
     *
     * @param {HTMLElement} field
     *
     * @return {String}
     */
    function getOptionId(field) {
        const match = /^options(?:_|\[)(\d+)/.exec(field.getAttribute('name') || '');

        return match ? match[1] : '';
    }

    /**
     * Returns the fields of the options with values.
     *
     * @return {HTMLElement[]}
     */
    function getFields() {
        return Array.from(
            wrapper.querySelectorAll('select[name^="options["], input[type="radio"], input[type="checkbox"]')
        ).filter(getOptionId);
    }

    /**
     * Returns the selected values of each option.
     *
     * @return {Object}
     */
    function getSelection() {
        const selection = {};

        getFields().forEach(function (field) {
            const optionId = getOptionId(field),
                isSelect = field.nodeName === 'SELECT',
                values = Array.from(isSelect ? field.selectedOptions : [field])
                    .filter((value) => isSelect || value.checked);

            selection[optionId] = (selection[optionId] || []).concat(
                values.map((value) => value.value).filter(Boolean)
            );
        });

        return selection;
    }

    /**
     * Checks whether several values of an option can be selected.
     *
     * @param {String} optionId
     *
     * @return {Boolean}
     */
    function isMultiple(optionId) {
        return getFields().some(
            (field) => getOptionId(field) === optionId && ['checkbox', 'select-multiple'].includes(field.type)
        );
    }

    /**
     * Returns the types of the relations that make a value unavailable.
     *
     * @param {Object} relations
     * @param {Object} selection
     *
     * @return {Number[]}
     */
    function getViolatedTypes(relations, selection) {
        const violated = [];

        for (const [optionId, optionRelations] of Object.entries(relations)) {
            const selected = selection[optionId] || [],
                values = Object.entries(optionRelations).map(([value, type]) => [value, Number(type)]),
                allowed = values.filter(([, type]) => type === ALLOW || type === ALLOW_HIDE),
                missing = allowed.filter(([value]) => !selected.includes(value));

            values.forEach(function ([value, type]) {
                if ((type === PROHIBIT || type === PROHIBIT_HIDE) && selected.includes(value)) {
                    violated.push(type);
                }
            });

            // only one value of a single choice can be selected, so each of them is enough
            if (missing.length > (isMultiple(optionId) || !allowed.length ? 0 : allowed.length - 1)) {
                violated.push(...missing.map(([, type]) => type));
            }
        }

        return violated;
    }

    /**
     * Updates one value.
     *
     * @param {HTMLElement} value
     * @param {Object} relations
     * @param {Object} selection
     *
     * @return {Boolean} whether the value had to be deselected
     */
    function updateValue(value, relations, selection) {
        const isEntry = value.nodeName === 'OPTION',
            property = isEntry ? 'selected' : 'checked',
            violated = getViolatedTypes(relations, selection),
            isDeselected = violated.length > 0 && value[property],
            element = isEntry ? value : value.closest('.choice') || value.parentElement;

        if (isDeselected) {
            value[property] = false;
        }

        value.disabled = violated.length > 0;
        element.hidden = violated.includes(ALLOW_HIDE) || violated.includes(PROHIBIT_HIDE);

        return isDeselected;
    }

    /**
     * Updates all values, and stops at the first one that had to be deselected.
     *
     * @return {HTMLElement|undefined} the field of the deselected value
     */
    function updateFields() {
        const selection = getSelection();

        return getFields().find(function (field) {
            const relations = config[getOptionId(field)] || {},
                values = field.nodeName === 'SELECT' ? Array.from(field.options) : [field];

            return values.some(
                (value) => relations[value.value] && updateValue(value, relations[value.value], selection)
            );
        });
    }

    /**
     * Applies the relations until no more value has to be deselected: this can affect further options.
     */
    function update() {
        const deselected = new Set();

        if (isUpdating) {
            return;
        }

        isUpdating = true;

        for (let field = updateFields(); field; field = updateFields()) {
            deselected.add(field);
        }

        deselected.forEach((field) => field.dispatchEvent(new Event('change', {bubbles: true})));
        isUpdating = false;
    }

    wrapper.addEventListener('change', update);
    update();
}());
