import type { GroupedData } from "../types/group-data.type";
import type { Operation } from "../types/operation.type";
import { AuthUtils } from "../utils/auth-utils";
import { HttpUtils } from "../utils/http-utils";
import { Balance } from "./balance/balance";

let incomeChart: any;
let expensesChart: any;

declare const Chart: any;


function createCharts(incomeData: number[], incomeLabels: string[], expenseData: number[], expenseLabels: string[]): void {
    const myIncome = document.getElementById('myIncome');
    const myExpenses = document.getElementById('myExpenses');

    if (!myIncome || !myExpenses) return;

    if (incomeChart) {
        incomeChart.destroy();
    }
    if (expensesChart) {
        expensesChart.destroy();
    }

    incomeChart = new Chart(myIncome, {
        type: 'pie',
        data: {
            labels: incomeLabels,
            datasets: [{
                label: 'Доходы',
                data: incomeData,
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'top',
                },
            }
        },
    });

    expensesChart = new Chart(myExpenses, {
        type: 'pie',
        data: {
            labels: expenseLabels,
            datasets: [{
                label: 'Расходы',
                data: expenseData,
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'top',
                },
            }
        },
    });
}


export class Dashboard {
    private openNewRoute: (url: string) => Promise<void>;
    private balance: Balance;
    private filterButtons!: NodeListOf<Element>;
    private startDateInput!: HTMLInputElement;
    private endDateInput!: HTMLInputElement;
    private intervalErrorElement!: HTMLElement;


    constructor(openNewRoute: (url: string) => Promise<void>) {
        this.openNewRoute = openNewRoute;
        this.balance = new Balance(openNewRoute); // удалила true т.к. ругался на 2 параметра

        if (!AuthUtils.getAuthInfo()) {
            this.openNewRoute('/login');
            return;
        }

        this.filterButtons = document.querySelectorAll('.btn-filter');
        this.startDateInput = document.getElementById('dateFrom') as HTMLInputElement;
        this.endDateInput = document.getElementById('dateTo') as HTMLInputElement;
        this.intervalErrorElement = document.getElementById('interval-error') as HTMLElement;

        this.handleFilterButtonClick();
        this.getOperationsDay();
    }

    private handleFilterButtonClick(): void {
        this.filterButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                this.handleFilterButton(e as MouseEvent);
            });
        });
    }

    private handleFilterButton(e: MouseEvent): void {
        this.filterButtons.forEach(button => {
            button.classList.remove('active');
            this.intervalErrorElement.style.display = 'none';
        });
        (e.currentTarget as HTMLElement).classList.add('active');


        //Функция очищения инпутов дат после нажатия на следующую кнопку фильтра исключая кнопку фильтра интервал
        if ((e.currentTarget as HTMLElement).id !== 'filter-interval') {
            if (this.startDateInput.value && this.endDateInput.value) {
                this.clearDateInputs();
            }
        }

        const filterType = (e.currentTarget as HTMLElement).id;
        switch (filterType) {
            case 'filter-today':
                this.getOperationsDay().then();
                break;
            case 'filter-week':
                this.getOperationsWeek().then();
                break;
            case 'filter-month':
                this.getOperationsMonth().then();
                break;
            case 'filter-year':
                this.getOperationsYear().then();
                break;
            case 'filter-all':
                this.getOperationsAll().then();
                break;
            case 'filter-interval':
                this.getOperationsByInterval().then();
                break;
            default:
                break;
        }
    }

    private clearDateInputs(): void {
        this.startDateInput.value = '';
        this.endDateInput.value = '';
    }

    private async getOperationsDay(): Promise<void> {
        const result = await HttpUtils.request('/operations?period=day');
        if (result.redirect) {
            return this.openNewRoute(result.redirect);
        }
        if (result.error || !result.response) {
            return;
            // alert('Возникла ошибка при запросе операций доходов/расходов');
        }
        let operations = result.response;
        this.updateCharts(operations);
    }

    private async getOperationsWeek(): Promise<void> {
        const result = await HttpUtils.request('/operations?period=week');
        if (result.redirect) {
            return this.openNewRoute(result.redirect);
        }
        if (result.error || !result.response) {
            return;
            //  alert('Возникла ошибка при запросе операций доходов/расходов');
        }
        let operations = result.response;
        this.updateCharts(operations);
    }

    private async getOperationsMonth(): Promise<void> {
        const result = await HttpUtils.request('/operations?period=month');
        if (result.redirect) {
            return this.openNewRoute(result.redirect);
        }
        if (result.error || !result.response) {
            return;
            // alert('Возникла ошибка при запросе операций доходов/расходов');
        }
        let operations = result.response;
        this.updateCharts(operations);
    }

    private async getOperationsYear(): Promise<void> {
        const result = await HttpUtils.request('/operations?period=year');
        if (result.redirect) {
            return this.openNewRoute(result.redirect);
        }
        if (result.error || !result.response) {
            return
            // alert('Возникла ошибка при запросе операций доходов/расходов');
        }
        let operations = result.response;
        this.updateCharts(operations);
    }

    private async getOperationsAll(): Promise<void> {
        const result = await HttpUtils.request('/operations?period=all');
        if (result.redirect) {
            return this.openNewRoute(result.redirect);
        }
        if (result.error || !result.response) {
            return
            // alert('Возникла ошибка при запросе операций доходов/расходов');
        }
        let operations = result.response;
        this.updateCharts(operations);
    }

    private async getOperationsByInterval(): Promise<void> {
        if (this.startDateInput.value && this.endDateInput.value) {
            this.intervalErrorElement.style.display = 'none';
        } else {
            this.intervalErrorElement.style.display = 'block';
            return;
        }

        const result = await HttpUtils.request(`/operations?period=interval&dateFrom=${this.startDateInput.value}&dateTo=${this.endDateInput.value}`);

        if (result.redirect) {
            return this.openNewRoute(result.redirect);
        }
        if (result.error || !result.response) {
            return
            // alert('Возникла ошибка при запросе операций доходов/расходов');
        }
        let operations = result.response;
        this.updateCharts(operations);
    }


    //Функция используется для обновления графиков на основе данных операций.
    private updateCharts(operations: Operation[]): void {
        const groupedIncome = this.groupByCategory(operations.filter(op => op.type === 'income'));
        const groupedExpenses = this.groupByCategory(operations.filter(op => op.type === 'expense'));
        const incomeData = Object.values(groupedIncome);
        const incomeLabels = Object.keys(groupedIncome);
        const expenseData = Object.values(groupedExpenses);
        const expenseLabels = Object.keys(groupedExpenses);

        createCharts(incomeData as number[], incomeLabels, expenseData as number[], expenseLabels);
    }

    private async loadOperations(period: string, dateFrom: string | null = null, dateTo: string | null = null): Promise<void> {
        let url = `/operations?period=${period}`;
        if (period === 'interval' && dateFrom && dateTo) {
            url += `&dateFrom=${dateFrom}&dateTo=${dateTo}`;
        }

        try {
            const result = await HttpUtils.request(url);

            if (result.redirect) {
                return this.openNewRoute(result.redirect);
            }

            if (result.error || !result.response) {
                console.error('Ошибка загрузки операций', result);
                return;
            }

            // Обновляем баланс при смене фильтра
            await this.balance.updateBalance();

            this.updateCharts(result.response);
        } catch (error) {
            console.error('Ошибка при запросе операций', error);
        }
    }

    //Функция используется для группировки операций по категориям и добавления туда сумм
    private groupByCategory(operations: Operation[]): GroupedData {
        const grouped: GroupedData = {};

        for (const op of operations) {
            const category = op.category;
            if (category) {
                if (!grouped[category]) {
                    grouped[category] = 0;
                }
                grouped[category] += op.amount;
            }
        }
        return grouped;
    }
}
