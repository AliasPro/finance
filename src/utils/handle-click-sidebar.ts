export class HandleLClickSidebar {
    private burgerIcon: HTMLElement | null;
    private sidebar: HTMLElement | null;

    constructor() {

        this.burgerIcon = document.getElementById('burger-icon');
        this.sidebar = document.getElementById('sidebar');

        this.handleClickSideBar();
    }

    private handleClickSideBar(): void {
        if (this.burgerIcon) {
            this.burgerIcon.addEventListener('click', () => {
                this.sidebar?.classList.toggle('active');
            });
        }

        document.addEventListener('click', (e: MouseEvent) => {
            const target = e.target as HTMLElement;
            if (this.sidebar && !this.sidebar.contains(target) && target !== this.burgerIcon) {
                this.sidebar.classList.remove('active');
            }
        });
    }
}