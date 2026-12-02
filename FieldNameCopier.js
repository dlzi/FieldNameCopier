(function () {
	'use strict';

	const cfg = window.ProcessWire && window.ProcessWire.config && window.ProcessWire.config.FieldNameCopier;
	if (!cfg || !cfg.modifierKey) return;

	let toastEl = null;
	let rafId = null;
	let fadeTimer = null;
	let removeTimer = null;

	function extractNameFromId(id) {
		if (!id) return null;
		if (id.indexOf('wrap_Inputfield_') === 0) return id.slice(16);
		if (id.indexOf('Inputfield_') === 0) return id.slice(11);
		if (id.indexOf('wrap_') === 0) return id.slice(5);
		return null;
	}

	function getFieldName(header) {
		const wrapper = header.closest('.Inputfield');
		if (!wrapper || wrapper.classList.contains('InputfieldRepeaterItem')) return null;

		// Prefer data-id (preserves original field name for Repeaters / context-renamed fields)
		const dataIdName = extractNameFromId(wrapper.getAttribute('data-id'));
		if (dataIdName) return dataIdName;

		const idName = extractNameFromId(wrapper.id);
		if (idName && !/^\d+$/.test(idName)) {
			return idName.replace(/_repeater\d+$/, '');
		}

		// Avoid grabbing a child field's input inside unnamed Fieldsets/Wrappers
		if (wrapper.classList.contains('InputfieldWrapper')) return null;

		const content = wrapper.querySelector(':scope > .InputfieldContent');
		if (!content) return null;

		const input = content.querySelector('input[name], select[name], textarea[name]');
		if (!input || !input.name) return null;

		return input.name.replace(/\[\]$/, '').replace(/_repeater\d+$/, '');
	}

	function showToast(msg) {
		cancelAnimationFrame(rafId);
		clearTimeout(fadeTimer);
		clearTimeout(removeTimer);

		if (!toastEl) {
			toastEl = document.createElement('div');
			toastEl.setAttribute('role', 'status');
			toastEl.setAttribute('aria-live', 'polite');
			toastEl.style.cssText = [
				'position:fixed', 'bottom:24px', 'right:24px',
				'background:#2d2d2d', 'color:#fff', 'padding:8px 14px',
				'border-radius:6px', 'font:13px/1.4 monospace',
				'z-index:99999', 'opacity:0', 'transition:opacity .2s',
				'pointer-events:none'
			].join(';');
			document.body.appendChild(toastEl);
		}

		toastEl.textContent = msg;

		rafId = requestAnimationFrame(function () {
			if (!toastEl) return;
			toastEl.style.opacity = '1';
			fadeTimer = setTimeout(function () {
				if (!toastEl) return;
				toastEl.style.opacity = '0';
				removeTimer = setTimeout(function () {
					if (toastEl) {
						toastEl.remove();
						toastEl = null;
					}
				}, 220);
			}, 1600);
		});
	}

	function fallbackCopy(text) {
		const active = document.activeElement;
		const ta = document.createElement('textarea');
		ta.value = text;
		ta.setAttribute('readonly', '');
		ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
		document.body.appendChild(ta);
		ta.select();

		let ok = false;
		try {
			ok = document.execCommand('copy');
		} catch (err) {
			ok = false;
		}

		ta.remove();
		if (active && typeof active.focus === 'function') {
			active.focus({ preventScroll: true });
		}
		return ok;
	}

	function copyName(name) {
		const label = (cfg.copiedLabel || 'Copied:') + ' ' + name;
		const done = function () {
			if (cfg.showToast) showToast(label);
		};

		if (navigator.clipboard && navigator.clipboard.writeText) {
			navigator.clipboard.writeText(name).then(done).catch(function () {
				if (fallbackCopy(name)) done();
			});
		} else if (fallbackCopy(name)) {
			done();
		}
	}

	function getCopyFieldName(e) {
		if (!e[cfg.modifierKey]) return null;
		if (!(e.target instanceof Element)) return null;
		if (e.target.closest('a, button, input, .InputfieldHeaderAction, .InputfieldRepeaterItemControls')) return null;

		const header = e.target.closest('.InputfieldHeader');
		if (!header) return null;

		return getFieldName(header);
	}

	// Prevent native Shift+click text range selection across the admin form
	if (cfg.modifierKey === 'shiftKey') {
		document.addEventListener('mousedown', function (e) {
			if (getCopyFieldName(e)) e.preventDefault();
		}, true);
	}

	document.addEventListener('click', function (e) {
		const name = getCopyFieldName(e);
		if (!name) return;

		e.preventDefault();
		e.stopImmediatePropagation();
		copyName(name);
	}, true);
}());
