import { HttpUtils } from "../../utils/http-utils.js";
import { UrlUtils } from "../../utils/url-utils.js";
import { Balance } from "../balance/balance.js";

export class IncomesExpensesEdit {
    constructor(openNewRoute) {
        this.openNewRoute = openNewRoute;
        this.balance = new Balance(openNewRoute, false);
        
        const id = UrlUtils.getUrlParam('id');

        if (!id) {
            return this.openNewRoute('/');
        }

        this.id = id;
        this.incomesExpensesOriginalData = null;

        this.typeSelectElement = document.getElementById('typeSelect');
        this.categorySelectElement = document.getElementById('categorySelect');
        this.amountInputElement = document.getElementById('amountInput');
        this.dateInputElement = document.getElementById('dateInput');
        this.commentInputElement = document.getElementById('commentInput');
        this.amountErrorElement = document.getElementById('amountError');
        this.dateErrorElement = document.getElementById('dateError');
        this.commentErrorElement = document.getElementById('commentError');

        const updateButton = document.getElementById('updateButton');
        if (updateButton) {
            updateButton.addEventListener('click', this.updateIncomesExpenses.bind(this));
        }

        this.init(id).then();
    }

    async init(id) {
        const orderData = await this.getIncomesExpenses(id);
        if (orderData) {
            this.showInfo(orderData);
            await this.updateCategories(orderData.type, orderData.category);
        }
    }

    async updateCategories(type, category) {
        if (type === 'income') {
            await this.getIncomesCategory(category);
        } else if (type === 'expense') {
            await this.getExpensesCategory(category);
        }
    }

    async getIncomesExpenses(id) {
        const result = await HttpUtils.request('/operations/' + id);

        if (result.redirect) {
            return this.openNewRoute(result.redirect);
        }

        if (result.error || !result.response || (result.response && result.response.error)) {
            console.log(result.response?.message);
            return;
        }

        this.incomesExpensesOriginalData = result.response;
        return result.response;
    }

    async getIncomesCategory(currentCategoryTitle) {
        const result = await HttpUtils.request('/categories/income');

        if (result.redirect) {
            return this.openNewRoute(result.redirect);
        }

        if (result.error || !result.response || (result.response && result.response.error)) {
            console.log(result.response?.message);
            return;
        }

        this.CategorySelect(result.response, currentCategoryTitle);
    }

    async getExpensesCategory(currentCategoryTitle) {
        const result = await HttpUtils.request('/categories/expense');

        if (result.redirect) {
            return this.openNewRoute(result.redirect);
        }

        if (result.error || !result.response || (result.response && result.response.error)) {
            console.log(result.response?.message);
            return;
        }

        this.CategorySelect(result.response, currentCategoryTitle);
    }

    CategorySelect(categories, currentCategoryTitle) {
        this.categorySelectElement.innerHTML = '';

        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category.id;
            option.innerText = category.title;
            if (currentCategoryTitle === category.title) {
                option.selected = true;
            }
            this.categorySelectElement.appendChild(option);
        });
    }

    showInfo(info) {
        this.typeSelectElement.value = info.type;
        this.amountInputElement.value = info.amount;
        this.dateInputElement.value = info.date;
        this.commentInputElement.value = info.comment || '';
    }

    validateForm() {
        let isValid = true;

        if (this.amountInputElement.value) {
            this.amountErrorElement.style.display = 'none';
        } else {
            this.amountErrorElement.style.display = 'block';
            isValid = false;
        }

        if (this.dateInputElement.value) {
            this.dateErrorElement.style.display = 'none';
        } else {
            this.dateErrorElement.style.display = 'block';
            isValid = false;
        }

        if (this.commentInputElement.value) {
            this.commentErrorElement.style.display = 'none';
        } else {
            this.commentErrorElement.style.display = 'block';
            isValid = false;
        }

        return isValid;
    }

    async updateIncomesExpenses(e) {
        e.preventDefault();

        if (!this.validateForm()) {
            return;
        }

        if (!this.incomesExpensesOriginalData) {
            alert('Данные операции не загружены');
            return;
        }

        // Отправляем ВСЕ данные
        const updateData = {
            type: this.typeSelectElement.value,
            category_id: Number(this.categorySelectElement.value),
            amount: parseInt(this.amountInputElement.value),
            date: this.dateInputElement.value,
            comment: this.commentInputElement.value
        };

        console.log('Sending update data:', updateData);

        const result = await HttpUtils.request('/operations/' + this.incomesExpensesOriginalData.id, 'PUT', true, updateData);

        if (result.redirect) {
            return this.openNewRoute(result.redirect);
        }

        if (result.error || !result.response) {
            alert('Возникла ошибка при редактировании данных дохода/расхода');
            return;
        }

        await this.balance.updateBalance();
        this.openNewRoute('/incomes-expenses');
    }
}