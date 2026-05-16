// import type { Income } from "../../types/income.type";
import type { Category } from "../../types/category.type";
import { HttpUtils } from "../../utils/http-utils";

declare const bootstrap: any;

export class IncomeList {
    private openNewRoute: (url: string) => Promise<void>;
    private deleteId: number | null;
    private deleteTitle: string | null;
    private deleteModal: any;

    constructor(openNewRoute: (url: string) => Promise<void>) {
        this.openNewRoute = openNewRoute;
        this.deleteId = null;
        this.deleteTitle = null;

        // Инициализация модального окна
        const modalElement = document.getElementById('deleteIncomeModal');
        if (modalElement) {
            this.deleteModal = new bootstrap.Modal(modalElement);
        }

        // Обработчик кнопки подтверждения
        const confirmBtn = document.getElementById('confirmIncomeDelete');
        if (confirmBtn) {
            confirmBtn.addEventListener('click', this.confirmDelete.bind(this));
        }

        this.getIncomes().catch(error => {
            console.log('Ошибка при загрузке категорий доходов:', error);
        });
    }

    private async getIncomes(): Promise<void> {
        try {
            const result = await HttpUtils.request('/categories/income');

            if (result.redirect) {
                return this.openNewRoute(result.redirect);
            }

            if (result.error || !result.response) {
                console.log('Ошибка при запросе категорий доходов');
                return;
            }

            let incomes = result.response;
            this.showIncomes(incomes);

        } catch (error) {
            console.log('Ошибка при запросе категорий доходов:', error);
        }
    }

    private showIncomes(incomes: Category[]): void {
        const incomesContainer = document.getElementById('incomes');

        if (!incomesContainer) {
            console.error('Элемент с id="incomes" не найден в DOM');
            return;
        }

        incomesContainer.innerHTML = '';

        if (!incomes || !Array.isArray(incomes)) {
            console.log('Нет данных для отображения');
            this.addAddNewBlock(incomesContainer);
            return;
        }

        incomes.forEach(income => {
            const incomeElement = document.createElement('div');
            incomeElement.className = 'categories-block';

            const incomeTitle = document.createElement('h3');
            incomeTitle.innerText = income.title;

            const buttonsDiv = document.createElement('div');
            buttonsDiv.className = 'button-container';

            const editButton = document.createElement('a');
            editButton.href = `/income-edit?id=${income.id}`;
            editButton.className = 'btn-edit';
            editButton.textContent = 'Редактировать';

            const deleteButton = document.createElement('button');
            deleteButton.className = 'btn-delete';
            deleteButton.textContent = 'Удалить';
            deleteButton.style.cursor = 'pointer';

            deleteButton.onclick = () => {
                this.deleteId = income.id;
                this.deleteTitle = income.title;

                // Обновляем текст в модальном окне
                const messageElement = document.getElementById('deleteIncomeMessage');
                if (messageElement) {
                    messageElement.innerHTML = `Вы действительно хотите удалить категорию <strong>"${income.title}"</strong>?`;
                }

                if (this.deleteModal) {
                    this.deleteModal.show();
                }
            };

            buttonsDiv.appendChild(editButton);
            buttonsDiv.appendChild(deleteButton);

            incomeElement.appendChild(incomeTitle);
            incomeElement.appendChild(buttonsDiv);
            incomesContainer.appendChild(incomeElement);
        });

        this.addAddNewBlock(incomesContainer);
    }

    private async confirmDelete(): Promise<void> {
        if (this.deleteId) {
            const result = await HttpUtils.request('/categories/income/' + this.deleteId, 'DELETE', true);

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
            await this.getIncomes();
        }
    }

    private addAddNewBlock(container: HTMLElement): void {
        const addNewLink = document.createElement('a');
        addNewLink.href = '/income-create';
        addNewLink.className = 'add-new-category';
        addNewLink.style.textDecoration = 'none';

        const addNewDiv = document.createElement('div');
        addNewDiv.className = 'categories-block add-new';
        addNewDiv.innerHTML = '<span>+</span>';

        addNewLink.appendChild(addNewDiv);
        container.appendChild(addNewLink);
    }
}