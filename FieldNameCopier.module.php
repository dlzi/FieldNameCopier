<?php namespace ProcessWire;

/**
 * FieldNameCopier
 *
 * Modifier+click on any Inputfield header in the admin copies the field name
 * to the clipboard instead of collapsing the field.
 *
 * @author  Daniel Zilli
 * @version 1.0.2
 * @license MIT
 *
 * @property string   $modifier_key
 * @property int|bool $show_toast
 */
class FieldNameCopier extends WireData implements Module, ConfigurableModule {

	private const VALID_MODIFIERS = ['ctrlKey', 'altKey', 'shiftKey', 'metaKey'];

	public static function getModuleInfo(): array {
		return [
			'title'    => 'Field Name Copier',
			'version'  => 102,
			'summary'  => 'Modifier+click on an Inputfield header copies the field name to clipboard.',
			'author'   => 'Daniel Zilli',
			'autoload' => 'template=admin',
			'singular' => true,
			'icon'     => 'clipboard',
			'requires' => ['ProcessWire>=3.0.0', 'PHP>=7.1.0'],
		];
	}

	public static function getDefaultData(): array {
		return [
			'modifier_key' => 'shiftKey',
			'show_toast'   => 1,
		];
	}

	public function __construct() {
		parent::__construct();
		$this->setArray(self::getDefaultData());
	}

	public function ready(): void {
		$config = $this->wire('config');
		$page   = $this->wire('page');
		$user   = $this->wire('user');

		if ($config->ajax || $config->cli) return;
		if (!$user || !$user->isLoggedin()) return;
		if (!$page || !$page->template || $page->template->name !== 'admin') return;

		$modifierKey = in_array($this->modifier_key, self::VALID_MODIFIERS, true)
			? $this->modifier_key
			: 'shiftKey';

		$config->js('FieldNameCopier', [
			'modifierKey' => $modifierKey,
			'showToast'   => (bool) $this->show_toast,
			'copiedLabel' => $this->_('Copied:'),
		]);

		$info = self::getModuleInfo();
		$config->scripts->add($config->urls->FieldNameCopier . 'FieldNameCopier.js?v=' . $info['version']);
	}

	public function getModuleConfigInputfields(InputfieldWrapper $inputfields): void {
		$modules = $this->wire('modules');

		/** @var InputfieldSelect $f */
		$f = $modules->get('InputfieldSelect');
		$f->attr('name', 'modifier_key');
		$f->label       = $this->_('Modifier key');
		$f->description = $this->_('Hold this key while clicking an Inputfield header to copy the field name. Shift is recommended for cross-platform use (Ctrl+click opens the context menu on macOS; Meta is intercepted on Windows).');
		$f->required    = true;
		$f->addOption('shiftKey', $this->_('Shift (recommended)'));
		$f->addOption('altKey',   $this->_('Alt / Option'));
		$f->addOption('ctrlKey',  $this->_('Ctrl (Windows / Linux)'));
		$f->addOption('metaKey',  $this->_('Meta (⌘ — macOS only)'));
		$f->attr('value', in_array($this->modifier_key, self::VALID_MODIFIERS, true) ? $this->modifier_key : 'shiftKey');
		$inputfields->add($f);

		/** @var InputfieldCheckbox $c */
		$c = $modules->get('InputfieldCheckbox');
		$c->attr('name', 'show_toast');
		$c->label       = $this->_('Show toast notification');
		$c->description = $this->_('Display a brief confirmation toast after copying.');
		$c->attr('value', 1);
		if (!empty($this->show_toast)) $c->attr('checked', 'checked');
		$inputfields->add($c);
	}
}
