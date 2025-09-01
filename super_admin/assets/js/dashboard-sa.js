document.addEventListener('DOMContentLoaded', function() {
            // Simulate chart loading
            setTimeout(function() {
                const chartPlaceholders = document.querySelectorAll('.chart-placeholder');
                chartPlaceholders.forEach(chart => {
                    chart.innerHTML = '<canvas id="activityChart" height="300"></canvas>';
                });
            }, 1000);
            
            // Active menu item
            const menuItems = document.querySelectorAll('.menu-item');
            menuItems.forEach(item => {
                item.addEventListener('click', function() {
                    menuItems.forEach(i => i.classList.remove('active'));
                    this.classList.add('active');
                });
            });
            
            // Toggle sidebar on small screens
            const sidebar = document.querySelector('.sidebar');
            document.querySelector('.sidebar-header').addEventListener('click', function() {
                if (window.innerWidth < 768) {
                    sidebar.classList.toggle('expanded');
                }
            });
        });