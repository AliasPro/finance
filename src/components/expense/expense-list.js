import { HttpUtils } from "../../utils/http-utils.js";

export class ExpenseList {
    constructor(openNewRoute) {
        this.openNewRoute = openNewRoute;
        this.deleteId = null;
        this.deleteTitle = null;

        // Инициализация модального окна
        const modalElement = document.getElementById('deleteExpenseModal');
        if (modalElement) {
            this.deleteModal = new bootstrap.Modal(modalElement);
        }

        // Обработчик кнопки подтверждения удаления
        const confirmBtn = document.getElementById('confirmExpenseDelete');
        if (confirmBtn) {
            // Убираем старые обработчики, чтобы не было дублирования
            const newConfirmBtn = confirmBtn.cloneNode(true);
            confirmBtn.parentNode.replaceChild(newConfirmBtn, confirmBtn);
            newConfirmBtn.addEventListener('click', this.confirmDelete.bind(this));
        }

        this.getExpenses().catch(error => {
            console.log('Ошибка при загрузке категорий расходов:', error);
        });
    }

    async getExpenses() {
        try {
            const result = await HttpUtils.request('/categories/expense');

            if (result.redirect) {
                return this.openNewRoute(result.redirect);
            }

            if (result.error || !result.response) {
                console.log('Ошибка при запросе категорий расходов');
                return;
            }

            let expenses = result.response;
            this.showExpenses(expenses);
            
        } catch (error) {
            console.log('Ошибка при запросе категорий расходов:', error);
        }
    }

    showExpenses(expenses) {
        const expensesElement = document.getElementById('expenses');
        
        if (!expensesElement) {
            console.error('Элемент с id="expenses" не найден в DOM');
            return;
        }

        // Очищаем контейнер
        expensesElement.innerHTML = '';

        if (!expenses || !Array.isArray(expenses)) {
            console.log('Нет данных для отображения');
            this.addAddNewBlock(expensesElement);
            return;
        }

        // Создаем карточки для каждой категории
        expenses.forEach(expense => {
            const expenseElement = document.createElement('div');
            expenseElement.className = 'categories-block';

            const expenseTitle = document.createElement('h3');
            expenseTitle.innerText = expense.title;

            const buttonsDiv = document.createElement('div');
            buttonsDiv.className = 'button-container';

            const editButton = document.createElement('a');
            editButton.href = `/expense-edit?id=${expense.id}`;
            editButton.className = 'btn-edit';
            editButton.textContent = 'Редактировать';

            const deleteButton = document.createElement('button');
            deleteButton.className = 'btn-delete';
            deleteButton.textContent = 'Удалить';
            deleteButton.style.cursor = 'pointer';
            
            deleteButton.onclick = () => {
                this.deleteId = expense.id;
                this.deleteTitle = expense.title;
                
                // Обновляем текст в модальном окне
                const messageElement = document.getElementById('deleteExpenseMessage');
                if (messageElement) {
                    messageElement.innerHTML = `Вы действительно хотите удалить категорию "<strong>${expense.title}</strong>"?`;
                }
                
                if (this.deleteModal) {
                    this.deleteModal.show();
                }
            };

            buttonsDiv.appendChild(editButton);
            buttonsDiv.appendChild(deleteButton);
            
            expenseElement.appendChild(expenseTitle);
            expenseElement.appendChild(buttonsDiv);
            expensesElement.appendChild(expenseElement);
        });

        // Добавляем блок с плюсиком в конец
        this.addAddNewBlock(expensesElement);
    }

    addAddNewBlock(container) {
        const addNewLink = document.createElement('a');
        addNewLink.href = '/expense-create';
        addNewLink.className = 'add-new-category';
        addNewLink.style.textDecoration = 'none';
        
        const addNewDiv = document.createElement('div');
        addNewDiv.className = 'categories-block add-new';
        addNewDiv.innerHTML = '<span>+</span>';
        
        addNewLink.appendChild(addNewDiv);
        container.appendChild(addNewLink);
    }

    async confirmDelete() {
        if (this.deleteId) {
            const result = await HttpUtils.request('/categories/expense/' + this.deleteId, 'DELETE', true);
            
            if (result.redirect) {
                return this.openNewRoute(result.redirect);
            }
            
            if (result.error) {
                alert('Возникла ошибка при удалении категории');
                return;
            }
            
            if (this.deleteModal) {
                this.deleteModal.hide();
            }
            
            // Обновляем список
            await this.getExpenses();
        }
    }
}