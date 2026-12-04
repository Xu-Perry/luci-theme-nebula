'use strict';
'require baseclass';
'require ui';

var ICONS = {
	status: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1"></rect><rect x="14" y="3" width="7" height="5" rx="1"></rect><rect x="14" y="12" width="7" height="9" rx="1"></rect><rect x="3" y="16" width="7" height="5" rx="1"></rect></svg>',
	system: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>',
	services: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"></path><path d="M2 17l10 5 10-5"></path><path d="M2 12l10 5 10-5"></path></svg>',
	network: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>',
	nas: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="6" rx="1"></rect><rect x="2" y="14" width="20" height="6" rx="1"></rect><line x1="6" y1="7" x2="6.01" y2="7"></line><line x1="6" y1="17" x2="6.01" y2="17"></line></svg>',
	vpn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>',
	docker: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path></svg>',
	logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>',
	default: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 21 7 21 17 12 22 3 17 3 7 12 2"></polygon></svg>'
};

var CHEVRON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>';

function makeIconSpan(cls, svgHtml) {
	var span = document.createElement('span');
	span.className = cls;
	span.innerHTML = svgHtml;
	return span;
}

return baseclass.extend({
	__init__: function() {
		ui.menu.load().then(L.bind(this.render, this));
	},

	render: function(tree) {
		var node = tree;
		var url = '';

		this.renderModeMenu(tree);

		if (L.env.dispatchpath.length >= 3) {
			for (var i = 0; i < 3 && node; i++) {
				node = node.children ? node.children[L.env.dispatchpath[i]] : null;
				url = url + (url ? '/' : '') + L.env.dispatchpath[i];
			}
			if (node)
				this.renderTabMenu(node, url);
		}

		this.updateBreadcrumb(tree);
		this.bindSidebarToggle();
	},

	renderModeMenu: function(tree) {
		var ul = document.querySelector('#modemenu');
		var children = ui.menu.getChildren(tree);

		for (var i = 0; i < children.length; i++) {
			var isActive = (L.env.requestpath.length ? children[i].name == L.env.requestpath[0] : i == 0);

			if (ul) {
				ul.appendChild(E('li', { 'class': isActive ? 'active' : null }, [
					E('a', { 'href': L.url(children[i].name) }, [ _(children[i].title) ])
				]));
			}

			if (isActive)
				this.renderMainMenu(children[i], children[i].name);
		}

		if (ul && ul.children.length > 1)
			ul.style.display = '';
	},

	renderMainMenu: function(tree, url, level) {
		var l = (level || 0) + 1;
		var children = ui.menu.getChildren(tree);

		if (children.length == 0 || l > 2)
			return null;

		var ul = E('ul', { 'class': level ? 'nb-sub-list' : 'nb-nav-list' });

		for (var i = 0; i < children.length; i++) {
			var child = children[i];
			var childUrl = url + '/' + child.name;
			var isActive = (L.env.dispatchpath[l] == child.name) && (L.env.dispatchpath[l - 1] == tree.name);
			var submenu = this.renderMainMenu(child, childUrl, l);
			var hasChildren = !!(submenu && submenu.children && submenu.children.length > 0);

			if (level) {
				var subLi = E('li', { 'class': isActive ? 'active' : null }, [
					E('a', {
						'href': L.url(childUrl),
						'class': isActive ? 'nb-sub-link active' : 'nb-sub-link'
					}, [ _(child.title) ])
				]);
				ul.appendChild(subLi);
			}
			else {
				var iconSvg = ICONS[child.name] || ICONS.default;
				var li = E('li', { 'class': 'nb-nav-group' + (isActive ? ' open active' : '') });
				var link = E('a', {
					'href': hasChildren ? '#' : L.url(childUrl),
					'class': 'nb-nav-item' + (isActive ? ' active' : ''),
					'title': _(child.title),
					'click': hasChildren ? L.bind(this.handleMenuExpand, this) : null
				}, [
					makeIconSpan('nb-nav-icon', iconSvg),
					E('span', { 'class': 'nb-nav-label' }, [ _(child.title) ]),
					hasChildren ? makeIconSpan('nb-nav-chevron', CHEVRON) : E('span', {})
				]);

				li.appendChild(link);
				if (hasChildren)
					li.appendChild(submenu);

				ul.appendChild(li);
			}
		}

		if (l == 1) {
			var nav = document.querySelector('#mainmenu');
			if (nav) {
				nav.innerHTML = '';
				nav.appendChild(ul);
				nav.style.display = '';
			}
		}

		return ul;
	},

	renderTabMenu: function(tree, url, level) {
		var container = document.querySelector('#tabmenu');
		if (!container)
			return null;

		var ul = E('ul', { 'class': 'tabs' });
		var children = ui.menu.getChildren(tree);
		var activeNode = null;

		for (var i = 0; i < children.length; i++) {
			var isActive = (L.env.dispatchpath[3 + (level || 0)] == children[i].name);
			var activeClass = isActive ? ' active' : '';
			var className = 'tabmenu-item-%s%s'.format(children[i].name, activeClass);

			ul.appendChild(E('li', { 'class': className }, [
				E('a', { 'href': L.url(url, children[i].name) }, [ _(children[i].title) ])
			]));

			if (isActive)
				activeNode = children[i];
		}

		if (ul.children.length == 0)
			return null;

		container.appendChild(ul);
		container.style.display = '';

		if (activeNode)
			this.renderTabMenu(activeNode, url + '/' + activeNode.name, (level || 0) + 1);

		return ul;
	},

	handleMenuExpand: function(ev) {
		ev.preventDefault();
		ev.stopPropagation();

		var root = document.documentElement;
		var a = ev.currentTarget;
		var group = a.parentNode;

		if (window.innerWidth > 900 && root.classList.contains('nb-sidebar-collapsed')) {
			root.classList.remove('nb-sidebar-collapsed');
			try { localStorage.setItem('nebula-sidebar', 'expanded'); } catch (e) {}
			group.classList.add('open');
			return;
		}

		group.classList.toggle('open');
	},

	updateBreadcrumb: function(tree) {
		var bc = document.querySelector('#nb-breadcrumb');
		if (!bc || !L.env.dispatchpath || L.env.dispatchpath.length < 2)
			return;

		var parts = [];
		var cur = tree;
		for (var i = 0; i < L.env.dispatchpath.length && cur && cur.children; i++) {
			cur = cur.children[L.env.dispatchpath[i]];
			if (cur && cur.title && i >= 1)
				parts.push(_(cur.title));
		}

		if (!parts.length)
			return;

		bc.innerHTML = '';
		for (var j = 0; j < parts.length; j++) {
			if (j > 0) {
				var sep = document.createElement('span');
				sep.className = 'sep';
				sep.textContent = '//';
				bc.appendChild(sep);
			}
			var sp = document.createElement('span');
			sp.className = (j === parts.length - 1) ? 'current' : 'parent';
			sp.textContent = parts[j];
			bc.appendChild(sp);
		}
	},

	bindSidebarToggle: function() {
		var btn = document.querySelector('#nb-sidebar-toggle');
		var mask = document.querySelector('#nb-mobile-mask');

		if (btn) {
			btn.addEventListener('click', function() {
				if (window.innerWidth <= 900) {
					document.body.classList.toggle('nb-mobile-open');
				} else {
					var collapsed = document.documentElement.classList.toggle('nb-sidebar-collapsed');
					try { localStorage.setItem('nebula-sidebar', collapsed ? 'collapsed' : 'expanded'); } catch (e) {}
				}
			});
		}

		if (mask) {
			mask.addEventListener('click', function() {
				document.body.classList.remove('nb-mobile-open');
			});
		}
	}
});
