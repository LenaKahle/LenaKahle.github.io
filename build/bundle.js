
(function(l, r) { if (!l || l.getElementById('livereloadscript')) return; r = l.createElement('script'); r.async = 1; r.src = '//' + (self.location.host || 'localhost').split(':')[0] + ':35729/livereload.js?snipver=1'; r.id = 'livereloadscript'; l.getElementsByTagName('head')[0].appendChild(r) })(self.document);
var app = (function () {
	'use strict';

	/** @returns {void} */
	function noop() {}

	/**
	 * @template T
	 * @template S
	 * @param {T} tar
	 * @param {S} src
	 * @returns {T & S}
	 */
	function assign(tar, src) {
		// @ts-ignore
		for (const k in src) tar[k] = src[k];
		return /** @type {T & S} */ (tar);
	}

	/** @returns {void} */
	function add_location(element, file, line, column, char) {
		element.__svelte_meta = {
			loc: { file, line, column, char }
		};
	}

	function run(fn) {
		return fn();
	}

	function blank_object() {
		return Object.create(null);
	}

	/**
	 * @param {Function[]} fns
	 * @returns {void}
	 */
	function run_all(fns) {
		fns.forEach(run);
	}

	/**
	 * @param {any} thing
	 * @returns {thing is Function}
	 */
	function is_function(thing) {
		return typeof thing === 'function';
	}

	/** @returns {boolean} */
	function safe_not_equal(a, b) {
		return a != a ? b == b : a !== b || (a && typeof a === 'object') || typeof a === 'function';
	}

	let src_url_equal_anchor;

	/**
	 * @param {string} element_src
	 * @param {string} url
	 * @returns {boolean}
	 */
	function src_url_equal(element_src, url) {
		if (element_src === url) return true;
		if (!src_url_equal_anchor) {
			src_url_equal_anchor = document.createElement('a');
		}
		// This is actually faster than doing URL(..).href
		src_url_equal_anchor.href = url;
		return element_src === src_url_equal_anchor.href;
	}

	/** @returns {boolean} */
	function is_empty(obj) {
		return Object.keys(obj).length === 0;
	}

	function subscribe(store, ...callbacks) {
		if (store == null) {
			for (const callback of callbacks) {
				callback(undefined);
			}
			return noop;
		}
		const unsub = store.subscribe(...callbacks);
		return unsub.unsubscribe ? () => unsub.unsubscribe() : unsub;
	}

	/** @type {typeof globalThis} */
	const globals =
		typeof window !== 'undefined'
			? window
			: typeof globalThis !== 'undefined'
			? globalThis
			: // @ts-ignore Node typings have this
			  global;

	/**
	 * @param {Node} target
	 * @param {Node} node
	 * @returns {void}
	 */
	function append(target, node) {
		target.appendChild(node);
	}

	/**
	 * @param {Node} target
	 * @param {Node} node
	 * @param {Node} [anchor]
	 * @returns {void}
	 */
	function insert(target, node, anchor) {
		target.insertBefore(node, anchor || null);
	}

	/**
	 * @param {Node} node
	 * @returns {void}
	 */
	function detach(node) {
		if (node.parentNode) {
			node.parentNode.removeChild(node);
		}
	}

	/**
	 * @returns {void} */
	function destroy_each(iterations, detaching) {
		for (let i = 0; i < iterations.length; i += 1) {
			if (iterations[i]) iterations[i].d(detaching);
		}
	}

	/**
	 * @template {keyof HTMLElementTagNameMap} K
	 * @param {K} name
	 * @returns {HTMLElementTagNameMap[K]}
	 */
	function element(name) {
		return document.createElement(name);
	}

	/**
	 * @template {keyof SVGElementTagNameMap} K
	 * @param {K} name
	 * @returns {SVGElement}
	 */
	function svg_element(name) {
		return document.createElementNS('http://www.w3.org/2000/svg', name);
	}

	/**
	 * @param {string} data
	 * @returns {Text}
	 */
	function text(data) {
		return document.createTextNode(data);
	}

	/**
	 * @returns {Text} */
	function space() {
		return text(' ');
	}

	/**
	 * @returns {Text} */
	function empty() {
		return text('');
	}

	/**
	 * @param {EventTarget} node
	 * @param {string} event
	 * @param {EventListenerOrEventListenerObject} handler
	 * @param {boolean | AddEventListenerOptions | EventListenerOptions} [options]
	 * @returns {() => void}
	 */
	function listen(node, event, handler, options) {
		node.addEventListener(event, handler, options);
		return () => node.removeEventListener(event, handler, options);
	}

	/**
	 * @param {Element} node
	 * @param {string} attribute
	 * @param {string} [value]
	 * @returns {void}
	 */
	function attr(node, attribute, value) {
		if (value == null) node.removeAttribute(attribute);
		else if (node.getAttribute(attribute) !== value) node.setAttribute(attribute, value);
	}

	/**
	 * @param {Element} element
	 * @returns {ChildNode[]}
	 */
	function children(element) {
		return Array.from(element.childNodes);
	}

	/**
	 * @returns {void} */
	function toggle_class(element, name, toggle) {
		// The `!!` is required because an `undefined` flag means flipping the current state.
		element.classList.toggle(name, !!toggle);
	}

	/**
	 * @template T
	 * @param {string} type
	 * @param {T} [detail]
	 * @param {{ bubbles?: boolean, cancelable?: boolean }} [options]
	 * @returns {CustomEvent<T>}
	 */
	function custom_event(type, detail, { bubbles = false, cancelable = false } = {}) {
		return new CustomEvent(type, { detail, bubbles, cancelable });
	}
	/** */
	class HtmlTag {
		/**
		 * @private
		 * @default false
		 */
		is_svg = false;
		/** parent for creating node */
		e = undefined;
		/** html tag nodes */
		n = undefined;
		/** target */
		t = undefined;
		/** anchor */
		a = undefined;
		constructor(is_svg = false) {
			this.is_svg = is_svg;
			this.e = this.n = null;
		}

		/**
		 * @param {string} html
		 * @returns {void}
		 */
		c(html) {
			this.h(html);
		}

		/**
		 * @param {string} html
		 * @param {HTMLElement | SVGElement} target
		 * @param {HTMLElement | SVGElement} anchor
		 * @returns {void}
		 */
		m(html, target, anchor = null) {
			if (!this.e) {
				if (this.is_svg)
					this.e = svg_element(/** @type {keyof SVGElementTagNameMap} */ (target.nodeName));
				/** #7364  target for <template> may be provided as #document-fragment(11) */ else
					this.e = element(
						/** @type {keyof HTMLElementTagNameMap} */ (
							target.nodeType === 11 ? 'TEMPLATE' : target.nodeName
						)
					);
				this.t =
					target.tagName !== 'TEMPLATE'
						? target
						: /** @type {HTMLTemplateElement} */ (target).content;
				this.c(html);
			}
			this.i(anchor);
		}

		/**
		 * @param {string} html
		 * @returns {void}
		 */
		h(html) {
			this.e.innerHTML = html;
			this.n = Array.from(
				this.e.nodeName === 'TEMPLATE' ? this.e.content.childNodes : this.e.childNodes
			);
		}

		/**
		 * @returns {void} */
		i(anchor) {
			for (let i = 0; i < this.n.length; i += 1) {
				insert(this.t, this.n[i], anchor);
			}
		}

		/**
		 * @param {string} html
		 * @returns {void}
		 */
		p(html) {
			this.d();
			this.h(html);
			this.i(this.a);
		}

		/**
		 * @returns {void} */
		d() {
			this.n.forEach(detach);
		}
	}

	/**
	 * @typedef {Node & {
	 * 	claim_order?: number;
	 * 	hydrate_init?: true;
	 * 	actual_end_child?: NodeEx;
	 * 	childNodes: NodeListOf<NodeEx>;
	 * }} NodeEx
	 */

	/** @typedef {ChildNode & NodeEx} ChildNodeEx */

	/** @typedef {NodeEx & { claim_order: number }} NodeEx2 */

	/**
	 * @typedef {ChildNodeEx[] & {
	 * 	claim_info?: {
	 * 		last_index: number;
	 * 		total_claimed: number;
	 * 	};
	 * }} ChildNodeArray
	 */

	let current_component;

	/** @returns {void} */
	function set_current_component(component) {
		current_component = component;
	}

	function get_current_component() {
		if (!current_component) throw new Error('Function called outside component initialization');
		return current_component;
	}

	/**
	 * The `onMount` function schedules a callback to run as soon as the component has been mounted to the DOM.
	 * It must be called during the component's initialisation (but doesn't need to live *inside* the component;
	 * it can be called from an external module).
	 *
	 * If a function is returned _synchronously_ from `onMount`, it will be called when the component is unmounted.
	 *
	 * `onMount` does not run inside a [server-side component](https://svelte.dev/docs#run-time-server-side-component-api).
	 *
	 * https://svelte.dev/docs/svelte#onmount
	 * @template T
	 * @param {() => import('./private.js').NotFunction<T> | Promise<import('./private.js').NotFunction<T>> | (() => any)} fn
	 * @returns {void}
	 */
	function onMount(fn) {
		get_current_component().$$.on_mount.push(fn);
	}

	/**
	 * Schedules a callback to run immediately after the component has been updated.
	 *
	 * The first time the callback runs will be after the initial `onMount`
	 *
	 * https://svelte.dev/docs/svelte#afterupdate
	 * @param {() => any} fn
	 * @returns {void}
	 */
	function afterUpdate(fn) {
		get_current_component().$$.after_update.push(fn);
	}

	/**
	 * Schedules a callback to run immediately before the component is unmounted.
	 *
	 * Out of `onMount`, `beforeUpdate`, `afterUpdate` and `onDestroy`, this is the
	 * only one that runs inside a server-side component.
	 *
	 * https://svelte.dev/docs/svelte#ondestroy
	 * @param {() => any} fn
	 * @returns {void}
	 */
	function onDestroy(fn) {
		get_current_component().$$.on_destroy.push(fn);
	}

	/**
	 * Creates an event dispatcher that can be used to dispatch [component events](https://svelte.dev/docs#template-syntax-component-directives-on-eventname).
	 * Event dispatchers are functions that can take two arguments: `name` and `detail`.
	 *
	 * Component events created with `createEventDispatcher` create a
	 * [CustomEvent](https://developer.mozilla.org/en-US/docs/Web/API/CustomEvent).
	 * These events do not [bubble](https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Building_blocks/Events#Event_bubbling_and_capture).
	 * The `detail` argument corresponds to the [CustomEvent.detail](https://developer.mozilla.org/en-US/docs/Web/API/CustomEvent/detail)
	 * property and can contain any type of data.
	 *
	 * The event dispatcher can be typed to narrow the allowed event names and the type of the `detail` argument:
	 * ```ts
	 * const dispatch = createEventDispatcher<{
	 *  loaded: never; // does not take a detail argument
	 *  change: string; // takes a detail argument of type string, which is required
	 *  optional: number | null; // takes an optional detail argument of type number
	 * }>();
	 * ```
	 *
	 * https://svelte.dev/docs/svelte#createeventdispatcher
	 * @template {Record<string, any>} [EventMap=any]
	 * @returns {import('./public.js').EventDispatcher<EventMap>}
	 */
	function createEventDispatcher() {
		const component = get_current_component();
		return (type, detail, { cancelable = false } = {}) => {
			const callbacks = component.$$.callbacks[type];
			if (callbacks) {
				// TODO are there situations where events could be dispatched
				// in a server (non-DOM) environment?
				const event = custom_event(/** @type {string} */ (type), detail, { cancelable });
				callbacks.slice().forEach((fn) => {
					fn.call(component, event);
				});
				return !event.defaultPrevented;
			}
			return true;
		};
	}

	// TODO figure out if we still want to support
	// shorthand events, or if we want to implement
	// a real bubbling mechanism
	/**
	 * @param component
	 * @param event
	 * @returns {void}
	 */
	function bubble(component, event) {
		const callbacks = component.$$.callbacks[event.type];
		if (callbacks) {
			// @ts-ignore
			callbacks.slice().forEach((fn) => fn.call(this, event));
		}
	}

	const dirty_components = [];
	const binding_callbacks = [];

	let render_callbacks = [];

	const flush_callbacks = [];

	const resolved_promise = /* @__PURE__ */ Promise.resolve();

	let update_scheduled = false;

	/** @returns {void} */
	function schedule_update() {
		if (!update_scheduled) {
			update_scheduled = true;
			resolved_promise.then(flush);
		}
	}

	/** @returns {Promise<void>} */
	function tick() {
		schedule_update();
		return resolved_promise;
	}

	/** @returns {void} */
	function add_render_callback(fn) {
		render_callbacks.push(fn);
	}

	/** @returns {void} */
	function add_flush_callback(fn) {
		flush_callbacks.push(fn);
	}

	// flush() calls callbacks in this order:
	// 1. All beforeUpdate callbacks, in order: parents before children
	// 2. All bind:this callbacks, in reverse order: children before parents.
	// 3. All afterUpdate callbacks, in order: parents before children. EXCEPT
	//    for afterUpdates called during the initial onMount, which are called in
	//    reverse order: children before parents.
	// Since callbacks might update component values, which could trigger another
	// call to flush(), the following steps guard against this:
	// 1. During beforeUpdate, any updated components will be added to the
	//    dirty_components array and will cause a reentrant call to flush(). Because
	//    the flush index is kept outside the function, the reentrant call will pick
	//    up where the earlier call left off and go through all dirty components. The
	//    current_component value is saved and restored so that the reentrant call will
	//    not interfere with the "parent" flush() call.
	// 2. bind:this callbacks cannot trigger new flush() calls.
	// 3. During afterUpdate, any updated components will NOT have their afterUpdate
	//    callback called a second time; the seen_callbacks set, outside the flush()
	//    function, guarantees this behavior.
	const seen_callbacks = new Set();

	let flushidx = 0; // Do *not* move this inside the flush() function

	/** @returns {void} */
	function flush() {
		// Do not reenter flush while dirty components are updated, as this can
		// result in an infinite loop. Instead, let the inner flush handle it.
		// Reentrancy is ok afterwards for bindings etc.
		if (flushidx !== 0) {
			return;
		}
		const saved_component = current_component;
		do {
			// first, call beforeUpdate functions
			// and update components
			try {
				while (flushidx < dirty_components.length) {
					const component = dirty_components[flushidx];
					flushidx++;
					set_current_component(component);
					update(component.$$);
				}
			} catch (e) {
				// reset dirty state to not end up in a deadlocked state and then rethrow
				dirty_components.length = 0;
				flushidx = 0;
				throw e;
			}
			set_current_component(null);
			dirty_components.length = 0;
			flushidx = 0;
			while (binding_callbacks.length) binding_callbacks.pop()();
			// then, once components are updated, call
			// afterUpdate functions. This may cause
			// subsequent updates...
			for (let i = 0; i < render_callbacks.length; i += 1) {
				const callback = render_callbacks[i];
				if (!seen_callbacks.has(callback)) {
					// ...so guard against infinite loops
					seen_callbacks.add(callback);
					callback();
				}
			}
			render_callbacks.length = 0;
		} while (dirty_components.length);
		while (flush_callbacks.length) {
			flush_callbacks.pop()();
		}
		update_scheduled = false;
		seen_callbacks.clear();
		set_current_component(saved_component);
	}

	/** @returns {void} */
	function update($$) {
		if ($$.fragment !== null) {
			$$.update();
			run_all($$.before_update);
			const dirty = $$.dirty;
			$$.dirty = [-1];
			$$.fragment && $$.fragment.p($$.ctx, dirty);
			$$.after_update.forEach(add_render_callback);
		}
	}

	/**
	 * Useful for example to execute remaining `afterUpdate` callbacks before executing `destroy`.
	 * @param {Function[]} fns
	 * @returns {void}
	 */
	function flush_render_callbacks(fns) {
		const filtered = [];
		const targets = [];
		render_callbacks.forEach((c) => (fns.indexOf(c) === -1 ? filtered.push(c) : targets.push(c)));
		targets.forEach((c) => c());
		render_callbacks = filtered;
	}

	const outroing = new Set();

	/**
	 * @type {Outro}
	 */
	let outros;

	/**
	 * @returns {void} */
	function group_outros() {
		outros = {
			r: 0,
			c: [],
			p: outros // parent group
		};
	}

	/**
	 * @returns {void} */
	function check_outros() {
		if (!outros.r) {
			run_all(outros.c);
		}
		outros = outros.p;
	}

	/**
	 * @param {import('./private.js').Fragment} block
	 * @param {0 | 1} [local]
	 * @returns {void}
	 */
	function transition_in(block, local) {
		if (block && block.i) {
			outroing.delete(block);
			block.i(local);
		}
	}

	/**
	 * @param {import('./private.js').Fragment} block
	 * @param {0 | 1} local
	 * @param {0 | 1} [detach]
	 * @param {() => void} [callback]
	 * @returns {void}
	 */
	function transition_out(block, local, detach, callback) {
		if (block && block.o) {
			if (outroing.has(block)) return;
			outroing.add(block);
			outros.c.push(() => {
				outroing.delete(block);
				if (callback) {
					if (detach) block.d(1);
					callback();
				}
			});
			block.o(local);
		} else if (callback) {
			callback();
		}
	}

	/** @typedef {1} INTRO */
	/** @typedef {0} OUTRO */
	/** @typedef {{ direction: 'in' | 'out' | 'both' }} TransitionOptions */
	/** @typedef {(node: Element, params: any, options: TransitionOptions) => import('../transition/public.js').TransitionConfig} TransitionFn */

	/**
	 * @typedef {Object} Outro
	 * @property {number} r
	 * @property {Function[]} c
	 * @property {Object} p
	 */

	/**
	 * @typedef {Object} PendingProgram
	 * @property {number} start
	 * @property {INTRO|OUTRO} b
	 * @property {Outro} [group]
	 */

	/**
	 * @typedef {Object} Program
	 * @property {number} a
	 * @property {INTRO|OUTRO} b
	 * @property {1|-1} d
	 * @property {number} duration
	 * @property {number} start
	 * @property {number} end
	 * @property {Outro} [group]
	 */

	// general each functions:

	function ensure_array_like(array_like_or_iterator) {
		return array_like_or_iterator?.length !== undefined
			? array_like_or_iterator
			: Array.from(array_like_or_iterator);
	}

	/** @returns {{}} */
	function get_spread_update(levels, updates) {
		const update = {};
		const to_null_out = {};
		const accounted_for = { $$scope: 1 };
		let i = levels.length;
		while (i--) {
			const o = levels[i];
			const n = updates[i];
			if (n) {
				for (const key in o) {
					if (!(key in n)) to_null_out[key] = 1;
				}
				for (const key in n) {
					if (!accounted_for[key]) {
						update[key] = n[key];
						accounted_for[key] = 1;
					}
				}
				levels[i] = n;
			} else {
				for (const key in o) {
					accounted_for[key] = 1;
				}
			}
		}
		for (const key in to_null_out) {
			if (!(key in update)) update[key] = undefined;
		}
		return update;
	}

	function get_spread_object(spread_props) {
		return typeof spread_props === 'object' && spread_props !== null ? spread_props : {};
	}

	/** @returns {void} */
	function bind(component, name, callback) {
		const index = component.$$.props[name];
		if (index !== undefined) {
			component.$$.bound[index] = callback;
			callback(component.$$.ctx[index]);
		}
	}

	/** @returns {void} */
	function create_component(block) {
		block && block.c();
	}

	/** @returns {void} */
	function mount_component(component, target, anchor) {
		const { fragment, after_update } = component.$$;
		fragment && fragment.m(target, anchor);
		// onMount happens before the initial afterUpdate
		add_render_callback(() => {
			const new_on_destroy = component.$$.on_mount.map(run).filter(is_function);
			// if the component was destroyed immediately
			// it will update the `$$.on_destroy` reference to `null`.
			// the destructured on_destroy may still reference to the old array
			if (component.$$.on_destroy) {
				component.$$.on_destroy.push(...new_on_destroy);
			} else {
				// Edge case - component was destroyed immediately,
				// most likely as a result of a binding initialising
				run_all(new_on_destroy);
			}
			component.$$.on_mount = [];
		});
		after_update.forEach(add_render_callback);
	}

	/** @returns {void} */
	function destroy_component(component, detaching) {
		const $$ = component.$$;
		if ($$.fragment !== null) {
			flush_render_callbacks($$.after_update);
			run_all($$.on_destroy);
			$$.fragment && $$.fragment.d(detaching);
			// TODO null out other refs, including component.$$ (but need to
			// preserve final state?)
			$$.on_destroy = $$.fragment = null;
			$$.ctx = [];
		}
	}

	/** @returns {void} */
	function make_dirty(component, i) {
		if (component.$$.dirty[0] === -1) {
			dirty_components.push(component);
			schedule_update();
			component.$$.dirty.fill(0);
		}
		component.$$.dirty[(i / 31) | 0] |= 1 << i % 31;
	}

	// TODO: Document the other params
	/**
	 * @param {SvelteComponent} component
	 * @param {import('./public.js').ComponentConstructorOptions} options
	 *
	 * @param {import('./utils.js')['not_equal']} not_equal Used to compare props and state values.
	 * @param {(target: Element | ShadowRoot) => void} [append_styles] Function that appends styles to the DOM when the component is first initialised.
	 * This will be the `add_css` function from the compiled component.
	 *
	 * @returns {void}
	 */
	function init(
		component,
		options,
		instance,
		create_fragment,
		not_equal,
		props,
		append_styles = null,
		dirty = [-1]
	) {
		const parent_component = current_component;
		set_current_component(component);
		/** @type {import('./private.js').T$$} */
		const $$ = (component.$$ = {
			fragment: null,
			ctx: [],
			// state
			props,
			update: noop,
			not_equal,
			bound: blank_object(),
			// lifecycle
			on_mount: [],
			on_destroy: [],
			on_disconnect: [],
			before_update: [],
			after_update: [],
			context: new Map(options.context || (parent_component ? parent_component.$$.context : [])),
			// everything else
			callbacks: blank_object(),
			dirty,
			skip_bound: false,
			root: options.target || parent_component.$$.root
		});
		append_styles && append_styles($$.root);
		let ready = false;
		$$.ctx = instance
			? instance(component, options.props || {}, (i, ret, ...rest) => {
					const value = rest.length ? rest[0] : ret;
					if ($$.ctx && not_equal($$.ctx[i], ($$.ctx[i] = value))) {
						if (!$$.skip_bound && $$.bound[i]) $$.bound[i](value);
						if (ready) make_dirty(component, i);
					}
					return ret;
			  })
			: [];
		$$.update();
		ready = true;
		run_all($$.before_update);
		// `false` as a special case of no DOM component
		$$.fragment = create_fragment ? create_fragment($$.ctx) : false;
		if (options.target) {
			if (options.hydrate) {
				// TODO: what is the correct type here?
				// @ts-expect-error
				const nodes = children(options.target);
				$$.fragment && $$.fragment.l(nodes);
				nodes.forEach(detach);
			} else {
				// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
				$$.fragment && $$.fragment.c();
			}
			if (options.intro) transition_in(component.$$.fragment);
			mount_component(component, options.target, options.anchor);
			flush();
		}
		set_current_component(parent_component);
	}

	/**
	 * Base class for Svelte components. Used when dev=false.
	 *
	 * @template {Record<string, any>} [Props=any]
	 * @template {Record<string, any>} [Events=any]
	 */
	class SvelteComponent {
		/**
		 * ### PRIVATE API
		 *
		 * Do not use, may change at any time
		 *
		 * @type {any}
		 */
		$$ = undefined;
		/**
		 * ### PRIVATE API
		 *
		 * Do not use, may change at any time
		 *
		 * @type {any}
		 */
		$$set = undefined;

		/** @returns {void} */
		$destroy() {
			destroy_component(this, 1);
			this.$destroy = noop;
		}

		/**
		 * @template {Extract<keyof Events, string>} K
		 * @param {K} type
		 * @param {((e: Events[K]) => void) | null | undefined} callback
		 * @returns {() => void}
		 */
		$on(type, callback) {
			if (!is_function(callback)) {
				return noop;
			}
			const callbacks = this.$$.callbacks[type] || (this.$$.callbacks[type] = []);
			callbacks.push(callback);
			return () => {
				const index = callbacks.indexOf(callback);
				if (index !== -1) callbacks.splice(index, 1);
			};
		}

		/**
		 * @param {Partial<Props>} props
		 * @returns {void}
		 */
		$set(props) {
			if (this.$$set && !is_empty(props)) {
				this.$$.skip_bound = true;
				this.$$set(props);
				this.$$.skip_bound = false;
			}
		}
	}

	/**
	 * @typedef {Object} CustomElementPropDefinition
	 * @property {string} [attribute]
	 * @property {boolean} [reflect]
	 * @property {'String'|'Boolean'|'Number'|'Array'|'Object'} [type]
	 */

	// generated during release, do not modify

	/**
	 * The current version, as set in package.json.
	 *
	 * https://svelte.dev/docs/svelte-compiler#svelte-version
	 * @type {string}
	 */
	const VERSION = '4.2.18';
	const PUBLIC_VERSION = '4';

	/**
	 * @template T
	 * @param {string} type
	 * @param {T} [detail]
	 * @returns {void}
	 */
	function dispatch_dev(type, detail) {
		document.dispatchEvent(custom_event(type, { version: VERSION, ...detail }, { bubbles: true }));
	}

	/**
	 * @param {Node} target
	 * @param {Node} node
	 * @returns {void}
	 */
	function append_dev(target, node) {
		dispatch_dev('SvelteDOMInsert', { target, node });
		append(target, node);
	}

	/**
	 * @param {Node} target
	 * @param {Node} node
	 * @param {Node} [anchor]
	 * @returns {void}
	 */
	function insert_dev(target, node, anchor) {
		dispatch_dev('SvelteDOMInsert', { target, node, anchor });
		insert(target, node, anchor);
	}

	/**
	 * @param {Node} node
	 * @returns {void}
	 */
	function detach_dev(node) {
		dispatch_dev('SvelteDOMRemove', { node });
		detach(node);
	}

	/**
	 * @param {Node} node
	 * @param {string} event
	 * @param {EventListenerOrEventListenerObject} handler
	 * @param {boolean | AddEventListenerOptions | EventListenerOptions} [options]
	 * @param {boolean} [has_prevent_default]
	 * @param {boolean} [has_stop_propagation]
	 * @param {boolean} [has_stop_immediate_propagation]
	 * @returns {() => void}
	 */
	function listen_dev(
		node,
		event,
		handler,
		options,
		has_prevent_default,
		has_stop_propagation,
		has_stop_immediate_propagation
	) {
		const modifiers =
			options === true ? ['capture'] : options ? Array.from(Object.keys(options)) : [];
		if (has_prevent_default) modifiers.push('preventDefault');
		if (has_stop_propagation) modifiers.push('stopPropagation');
		if (has_stop_immediate_propagation) modifiers.push('stopImmediatePropagation');
		dispatch_dev('SvelteDOMAddEventListener', { node, event, handler, modifiers });
		const dispose = listen(node, event, handler, options);
		return () => {
			dispatch_dev('SvelteDOMRemoveEventListener', { node, event, handler, modifiers });
			dispose();
		};
	}

	/**
	 * @param {Element} node
	 * @param {string} attribute
	 * @param {string} [value]
	 * @returns {void}
	 */
	function attr_dev(node, attribute, value) {
		attr(node, attribute, value);
		if (value == null) dispatch_dev('SvelteDOMRemoveAttribute', { node, attribute });
		else dispatch_dev('SvelteDOMSetAttribute', { node, attribute, value });
	}

	/**
	 * @param {Text} text
	 * @param {unknown} data
	 * @returns {void}
	 */
	function set_data_dev(text, data) {
		data = '' + data;
		if (text.data === data) return;
		dispatch_dev('SvelteDOMSetData', { node: text, data });
		text.data = /** @type {string} */ (data);
	}

	function ensure_array_like_dev(arg) {
		if (
			typeof arg !== 'string' &&
			!(arg && typeof arg === 'object' && 'length' in arg) &&
			!(typeof Symbol === 'function' && arg && Symbol.iterator in arg)
		) {
			throw new Error('{#each} only works with iterable values.');
		}
		return ensure_array_like(arg);
	}

	/**
	 * @returns {void} */
	function validate_slots(name, slot, keys) {
		for (const slot_key of Object.keys(slot)) {
			if (!~keys.indexOf(slot_key)) {
				console.warn(`<${name}> received an unexpected slot "${slot_key}".`);
			}
		}
	}

	function construct_svelte_component_dev(component, props) {
		const error_message = 'this={...} of <svelte:component> should specify a Svelte component.';
		try {
			const instance = new component(props);
			if (!instance.$$ || !instance.$set || !instance.$on || !instance.$destroy) {
				throw new Error(error_message);
			}
			return instance;
		} catch (err) {
			const { message } = err;
			if (typeof message === 'string' && message.indexOf('is not a constructor') !== -1) {
				throw new Error(error_message);
			} else {
				throw err;
			}
		}
	}

	/**
	 * Base class for Svelte components with some minor dev-enhancements. Used when dev=true.
	 *
	 * Can be used to create strongly typed Svelte components.
	 *
	 * #### Example:
	 *
	 * You have component library on npm called `component-library`, from which
	 * you export a component called `MyComponent`. For Svelte+TypeScript users,
	 * you want to provide typings. Therefore you create a `index.d.ts`:
	 * ```ts
	 * import { SvelteComponent } from "svelte";
	 * export class MyComponent extends SvelteComponent<{foo: string}> {}
	 * ```
	 * Typing this makes it possible for IDEs like VS Code with the Svelte extension
	 * to provide intellisense and to use the component like this in a Svelte file
	 * with TypeScript:
	 * ```svelte
	 * <script lang="ts">
	 * 	import { MyComponent } from "component-library";
	 * </script>
	 * <MyComponent foo={'bar'} />
	 * ```
	 * @template {Record<string, any>} [Props=any]
	 * @template {Record<string, any>} [Events=any]
	 * @template {Record<string, any>} [Slots=any]
	 * @extends {SvelteComponent<Props, Events>}
	 */
	class SvelteComponentDev extends SvelteComponent {
		/**
		 * For type checking capabilities only.
		 * Does not exist at runtime.
		 * ### DO NOT USE!
		 *
		 * @type {Props}
		 */
		$$prop_def;
		/**
		 * For type checking capabilities only.
		 * Does not exist at runtime.
		 * ### DO NOT USE!
		 *
		 * @type {Events}
		 */
		$$events_def;
		/**
		 * For type checking capabilities only.
		 * Does not exist at runtime.
		 * ### DO NOT USE!
		 *
		 * @type {Slots}
		 */
		$$slot_def;

		/** @param {import('./public.js').ComponentConstructorOptions<Props>} options */
		constructor(options) {
			if (!options || (!options.target && !options.$$inline)) {
				throw new Error("'target' is a required option");
			}
			super();
		}

		/** @returns {void} */
		$destroy() {
			super.$destroy();
			this.$destroy = () => {
				console.warn('Component was already destroyed'); // eslint-disable-line no-console
			};
		}

		/** @returns {void} */
		$capture_state() {}

		/** @returns {void} */
		$inject_state() {}
	}

	if (typeof window !== 'undefined')
		// @ts-ignore
		(window.__svelte || (window.__svelte = { v: new Set() })).v.add(PUBLIC_VERSION);

	const subscriber_queue = [];

	/**
	 * Creates a `Readable` store that allows reading by subscription.
	 *
	 * https://svelte.dev/docs/svelte-store#readable
	 * @template T
	 * @param {T} [value] initial value
	 * @param {import('./public.js').StartStopNotifier<T>} [start]
	 * @returns {import('./public.js').Readable<T>}
	 */
	function readable(value, start) {
		return {
			subscribe: writable(value, start).subscribe
		};
	}

	/**
	 * Create a `Writable` store that allows both updating and reading by subscription.
	 *
	 * https://svelte.dev/docs/svelte-store#writable
	 * @template T
	 * @param {T} [value] initial value
	 * @param {import('./public.js').StartStopNotifier<T>} [start]
	 * @returns {import('./public.js').Writable<T>}
	 */
	function writable(value, start = noop) {
		/** @type {import('./public.js').Unsubscriber} */
		let stop;
		/** @type {Set<import('./private.js').SubscribeInvalidateTuple<T>>} */
		const subscribers = new Set();
		/** @param {T} new_value
		 * @returns {void}
		 */
		function set(new_value) {
			if (safe_not_equal(value, new_value)) {
				value = new_value;
				if (stop) {
					// store is ready
					const run_queue = !subscriber_queue.length;
					for (const subscriber of subscribers) {
						subscriber[1]();
						subscriber_queue.push(subscriber, value);
					}
					if (run_queue) {
						for (let i = 0; i < subscriber_queue.length; i += 2) {
							subscriber_queue[i][0](subscriber_queue[i + 1]);
						}
						subscriber_queue.length = 0;
					}
				}
			}
		}

		/**
		 * @param {import('./public.js').Updater<T>} fn
		 * @returns {void}
		 */
		function update(fn) {
			set(fn(value));
		}

		/**
		 * @param {import('./public.js').Subscriber<T>} run
		 * @param {import('./private.js').Invalidator<T>} [invalidate]
		 * @returns {import('./public.js').Unsubscriber}
		 */
		function subscribe(run, invalidate = noop) {
			/** @type {import('./private.js').SubscribeInvalidateTuple<T>} */
			const subscriber = [run, invalidate];
			subscribers.add(subscriber);
			if (subscribers.size === 1) {
				stop = start(set, update) || noop;
			}
			run(value);
			return () => {
				subscribers.delete(subscriber);
				if (subscribers.size === 0 && stop) {
					stop();
					stop = null;
				}
			};
		}
		return { set, update, subscribe };
	}

	/**
	 * Derived value store by synchronizing one or more readable stores and
	 * applying an aggregation function over its input values.
	 *
	 * https://svelte.dev/docs/svelte-store#derived
	 * @template {import('./private.js').Stores} S
	 * @template T
	 * @overload
	 * @param {S} stores - input stores
	 * @param {(values: import('./private.js').StoresValues<S>, set: (value: T) => void, update: (fn: import('./public.js').Updater<T>) => void) => import('./public.js').Unsubscriber | void} fn - function callback that aggregates the values
	 * @param {T} [initial_value] - initial value
	 * @returns {import('./public.js').Readable<T>}
	 */

	/**
	 * Derived value store by synchronizing one or more readable stores and
	 * applying an aggregation function over its input values.
	 *
	 * https://svelte.dev/docs/svelte-store#derived
	 * @template {import('./private.js').Stores} S
	 * @template T
	 * @overload
	 * @param {S} stores - input stores
	 * @param {(values: import('./private.js').StoresValues<S>) => T} fn - function callback that aggregates the values
	 * @param {T} [initial_value] - initial value
	 * @returns {import('./public.js').Readable<T>}
	 */

	/**
	 * @template {import('./private.js').Stores} S
	 * @template T
	 * @param {S} stores
	 * @param {Function} fn
	 * @param {T} [initial_value]
	 * @returns {import('./public.js').Readable<T>}
	 */
	function derived(stores, fn, initial_value) {
		const single = !Array.isArray(stores);
		/** @type {Array<import('./public.js').Readable<any>>} */
		const stores_array = single ? [stores] : stores;
		if (!stores_array.every(Boolean)) {
			throw new Error('derived() expects stores as input, got a falsy value');
		}
		const auto = fn.length < 2;
		return readable(initial_value, (set, update) => {
			let started = false;
			const values = [];
			let pending = 0;
			let cleanup = noop;
			const sync = () => {
				if (pending) {
					return;
				}
				cleanup();
				const result = fn(single ? values[0] : values, set, update);
				if (auto) {
					set(result);
				} else {
					cleanup = is_function(result) ? result : noop;
				}
			};
			const unsubscribers = stores_array.map((store, i) =>
				subscribe(
					store,
					(value) => {
						values[i] = value;
						pending &= ~(1 << i);
						if (started) {
							sync();
						}
					},
					() => {
						pending |= 1 << i;
					}
				)
			);
			started = true;
			sync();
			return function stop() {
				run_all(unsubscribers);
				cleanup();
				// We need to set this to false because callbacks can still happen despite having unsubscribed:
				// Callbacks might already be placed in the queue which doesn't know it should no longer
				// invoke this derived store.
				started = false;
			};
		});
	}

	function parse(str, loose) {
		if (str instanceof RegExp) return { keys:false, pattern:str };
		var c, o, tmp, ext, keys=[], pattern='', arr = str.split('/');
		arr[0] || arr.shift();

		while (tmp = arr.shift()) {
			c = tmp[0];
			if (c === '*') {
				keys.push('wild');
				pattern += '/(.*)';
			} else if (c === ':') {
				o = tmp.indexOf('?', 1);
				ext = tmp.indexOf('.', 1);
				keys.push( tmp.substring(1, !!~o ? o : !!~ext ? ext : tmp.length) );
				pattern += !!~o && !~ext ? '(?:/([^/]+?))?' : '/([^/]+?)';
				if (!!~ext) pattern += (!!~o ? '?' : '') + '\\' + tmp.substring(ext);
			} else {
				pattern += '/' + tmp;
			}
		}

		return {
			keys: keys,
			pattern: new RegExp('^' + pattern + (loose ? '(?=$|\/)' : '\/?$'), 'i')
		};
	}

	/* node_modules/svelte-spa-router/Router.svelte generated by Svelte v4.2.18 */

	const { Error: Error_1$1, Object: Object_1, console: console_1$1 } = globals;

	// (246:0) {:else}
	function create_else_block$3(ctx) {
		let switch_instance;
		let switch_instance_anchor;
		let current;
		const switch_instance_spread_levels = [/*props*/ ctx[2]];
		var switch_value = /*component*/ ctx[0];

		function switch_props(ctx, dirty) {
			let switch_instance_props = {};

			for (let i = 0; i < switch_instance_spread_levels.length; i += 1) {
				switch_instance_props = assign(switch_instance_props, switch_instance_spread_levels[i]);
			}

			if (dirty !== undefined && dirty & /*props*/ 4) {
				switch_instance_props = assign(switch_instance_props, get_spread_update(switch_instance_spread_levels, [get_spread_object(/*props*/ ctx[2])]));
			}

			return {
				props: switch_instance_props,
				$$inline: true
			};
		}

		if (switch_value) {
			switch_instance = construct_svelte_component_dev(switch_value, switch_props(ctx));
			switch_instance.$on("routeEvent", /*routeEvent_handler_1*/ ctx[7]);
		}

		const block = {
			c: function create() {
				if (switch_instance) create_component(switch_instance.$$.fragment);
				switch_instance_anchor = empty();
			},
			m: function mount(target, anchor) {
				if (switch_instance) mount_component(switch_instance, target, anchor);
				insert_dev(target, switch_instance_anchor, anchor);
				current = true;
			},
			p: function update(ctx, dirty) {
				if (dirty & /*component*/ 1 && switch_value !== (switch_value = /*component*/ ctx[0])) {
					if (switch_instance) {
						group_outros();
						const old_component = switch_instance;

						transition_out(old_component.$$.fragment, 1, 0, () => {
							destroy_component(old_component, 1);
						});

						check_outros();
					}

					if (switch_value) {
						switch_instance = construct_svelte_component_dev(switch_value, switch_props(ctx, dirty));
						switch_instance.$on("routeEvent", /*routeEvent_handler_1*/ ctx[7]);
						create_component(switch_instance.$$.fragment);
						transition_in(switch_instance.$$.fragment, 1);
						mount_component(switch_instance, switch_instance_anchor.parentNode, switch_instance_anchor);
					} else {
						switch_instance = null;
					}
				} else if (switch_value) {
					const switch_instance_changes = (dirty & /*props*/ 4)
					? get_spread_update(switch_instance_spread_levels, [get_spread_object(/*props*/ ctx[2])])
					: {};

					switch_instance.$set(switch_instance_changes);
				}
			},
			i: function intro(local) {
				if (current) return;
				if (switch_instance) transition_in(switch_instance.$$.fragment, local);
				current = true;
			},
			o: function outro(local) {
				if (switch_instance) transition_out(switch_instance.$$.fragment, local);
				current = false;
			},
			d: function destroy(detaching) {
				if (detaching) {
					detach_dev(switch_instance_anchor);
				}

				if (switch_instance) destroy_component(switch_instance, detaching);
			}
		};

		dispatch_dev("SvelteRegisterBlock", {
			block,
			id: create_else_block$3.name,
			type: "else",
			source: "(246:0) {:else}",
			ctx
		});

		return block;
	}

	// (239:0) {#if componentParams}
	function create_if_block$5(ctx) {
		let switch_instance;
		let switch_instance_anchor;
		let current;
		const switch_instance_spread_levels = [{ params: /*componentParams*/ ctx[1] }, /*props*/ ctx[2]];
		var switch_value = /*component*/ ctx[0];

		function switch_props(ctx, dirty) {
			let switch_instance_props = {};

			for (let i = 0; i < switch_instance_spread_levels.length; i += 1) {
				switch_instance_props = assign(switch_instance_props, switch_instance_spread_levels[i]);
			}

			if (dirty !== undefined && dirty & /*componentParams, props*/ 6) {
				switch_instance_props = assign(switch_instance_props, get_spread_update(switch_instance_spread_levels, [
					dirty & /*componentParams*/ 2 && { params: /*componentParams*/ ctx[1] },
					dirty & /*props*/ 4 && get_spread_object(/*props*/ ctx[2])
				]));
			}

			return {
				props: switch_instance_props,
				$$inline: true
			};
		}

		if (switch_value) {
			switch_instance = construct_svelte_component_dev(switch_value, switch_props(ctx));
			switch_instance.$on("routeEvent", /*routeEvent_handler*/ ctx[6]);
		}

		const block = {
			c: function create() {
				if (switch_instance) create_component(switch_instance.$$.fragment);
				switch_instance_anchor = empty();
			},
			m: function mount(target, anchor) {
				if (switch_instance) mount_component(switch_instance, target, anchor);
				insert_dev(target, switch_instance_anchor, anchor);
				current = true;
			},
			p: function update(ctx, dirty) {
				if (dirty & /*component*/ 1 && switch_value !== (switch_value = /*component*/ ctx[0])) {
					if (switch_instance) {
						group_outros();
						const old_component = switch_instance;

						transition_out(old_component.$$.fragment, 1, 0, () => {
							destroy_component(old_component, 1);
						});

						check_outros();
					}

					if (switch_value) {
						switch_instance = construct_svelte_component_dev(switch_value, switch_props(ctx, dirty));
						switch_instance.$on("routeEvent", /*routeEvent_handler*/ ctx[6]);
						create_component(switch_instance.$$.fragment);
						transition_in(switch_instance.$$.fragment, 1);
						mount_component(switch_instance, switch_instance_anchor.parentNode, switch_instance_anchor);
					} else {
						switch_instance = null;
					}
				} else if (switch_value) {
					const switch_instance_changes = (dirty & /*componentParams, props*/ 6)
					? get_spread_update(switch_instance_spread_levels, [
							dirty & /*componentParams*/ 2 && { params: /*componentParams*/ ctx[1] },
							dirty & /*props*/ 4 && get_spread_object(/*props*/ ctx[2])
						])
					: {};

					switch_instance.$set(switch_instance_changes);
				}
			},
			i: function intro(local) {
				if (current) return;
				if (switch_instance) transition_in(switch_instance.$$.fragment, local);
				current = true;
			},
			o: function outro(local) {
				if (switch_instance) transition_out(switch_instance.$$.fragment, local);
				current = false;
			},
			d: function destroy(detaching) {
				if (detaching) {
					detach_dev(switch_instance_anchor);
				}

				if (switch_instance) destroy_component(switch_instance, detaching);
			}
		};

		dispatch_dev("SvelteRegisterBlock", {
			block,
			id: create_if_block$5.name,
			type: "if",
			source: "(239:0) {#if componentParams}",
			ctx
		});

		return block;
	}

	function create_fragment$b(ctx) {
		let current_block_type_index;
		let if_block;
		let if_block_anchor;
		let current;
		const if_block_creators = [create_if_block$5, create_else_block$3];
		const if_blocks = [];

		function select_block_type(ctx, dirty) {
			if (/*componentParams*/ ctx[1]) return 0;
			return 1;
		}

		current_block_type_index = select_block_type(ctx);
		if_block = if_blocks[current_block_type_index] = if_block_creators[current_block_type_index](ctx);

		const block = {
			c: function create() {
				if_block.c();
				if_block_anchor = empty();
			},
			l: function claim(nodes) {
				throw new Error_1$1("options.hydrate only works if the component was compiled with the `hydratable: true` option");
			},
			m: function mount(target, anchor) {
				if_blocks[current_block_type_index].m(target, anchor);
				insert_dev(target, if_block_anchor, anchor);
				current = true;
			},
			p: function update(ctx, [dirty]) {
				let previous_block_index = current_block_type_index;
				current_block_type_index = select_block_type(ctx);

				if (current_block_type_index === previous_block_index) {
					if_blocks[current_block_type_index].p(ctx, dirty);
				} else {
					group_outros();

					transition_out(if_blocks[previous_block_index], 1, 1, () => {
						if_blocks[previous_block_index] = null;
					});

					check_outros();
					if_block = if_blocks[current_block_type_index];

					if (!if_block) {
						if_block = if_blocks[current_block_type_index] = if_block_creators[current_block_type_index](ctx);
						if_block.c();
					} else {
						if_block.p(ctx, dirty);
					}

					transition_in(if_block, 1);
					if_block.m(if_block_anchor.parentNode, if_block_anchor);
				}
			},
			i: function intro(local) {
				if (current) return;
				transition_in(if_block);
				current = true;
			},
			o: function outro(local) {
				transition_out(if_block);
				current = false;
			},
			d: function destroy(detaching) {
				if (detaching) {
					detach_dev(if_block_anchor);
				}

				if_blocks[current_block_type_index].d(detaching);
			}
		};

		dispatch_dev("SvelteRegisterBlock", {
			block,
			id: create_fragment$b.name,
			type: "component",
			source: "",
			ctx
		});

		return block;
	}

	function getLocation() {
		const hashPosition = window.location.href.indexOf('#/');

		let location = hashPosition > -1
		? window.location.href.substr(hashPosition + 1)
		: '/';

		// Check if there's a querystring
		const qsPosition = location.indexOf('?');

		let querystring = '';

		if (qsPosition > -1) {
			querystring = location.substr(qsPosition + 1);
			location = location.substr(0, qsPosition);
		}

		return { location, querystring };
	}

	const loc = readable(null, // eslint-disable-next-line prefer-arrow-callback
	function start(set) {
		set(getLocation());

		const update = () => {
			set(getLocation());
		};

		window.addEventListener('hashchange', update, false);

		return function stop() {
			window.removeEventListener('hashchange', update, false);
		};
	});

	const location = derived(loc, _loc => _loc.location);
	const querystring = derived(loc, _loc => _loc.querystring);
	const params = writable(undefined);

	async function push(location) {
		if (!location || location.length < 1 || location.charAt(0) != '/' && location.indexOf('#/') !== 0) {
			throw Error('Invalid parameter location');
		}

		// Execute this code when the current call stack is complete
		await tick();

		// Note: this will include scroll state in history even when restoreScrollState is false
		history.replaceState(
			{
				...history.state,
				__svelte_spa_router_scrollX: window.scrollX,
				__svelte_spa_router_scrollY: window.scrollY
			},
			undefined
		);

		window.location.hash = (location.charAt(0) == '#' ? '' : '#') + location;
	}

	async function pop() {
		// Execute this code when the current call stack is complete
		await tick();

		window.history.back();
	}

	async function replace(location) {
		if (!location || location.length < 1 || location.charAt(0) != '/' && location.indexOf('#/') !== 0) {
			throw Error('Invalid parameter location');
		}

		// Execute this code when the current call stack is complete
		await tick();

		const dest = (location.charAt(0) == '#' ? '' : '#') + location;

		try {
			const newState = { ...history.state };
			delete newState['__svelte_spa_router_scrollX'];
			delete newState['__svelte_spa_router_scrollY'];
			window.history.replaceState(newState, undefined, dest);
		} catch(e) {
			// eslint-disable-next-line no-console
			console.warn('Caught exception while replacing the current page. If you\'re running this in the Svelte REPL, please note that the `replace` method might not work in this environment.');
		}

		// The method above doesn't trigger the hashchange event, so let's do that manually
		window.dispatchEvent(new Event('hashchange'));
	}

	function link$1(node, opts) {
		opts = linkOpts(opts);

		// Only apply to <a> tags
		if (!node || !node.tagName || node.tagName.toLowerCase() != 'a') {
			throw Error('Action "link" can only be used with <a> tags');
		}

		updateLink(node, opts);

		return {
			update(updated) {
				updated = linkOpts(updated);
				updateLink(node, updated);
			}
		};
	}

	function restoreScroll(state) {
		// If this exists, then this is a back navigation: restore the scroll position
		if (state) {
			window.scrollTo(state.__svelte_spa_router_scrollX, state.__svelte_spa_router_scrollY);
		} else {
			// Otherwise this is a forward navigation: scroll to top
			window.scrollTo(0, 0);
		}
	}

	// Internal function used by the link function
	function updateLink(node, opts) {
		let href = opts.href || node.getAttribute('href');

		// Destination must start with '/' or '#/'
		if (href && href.charAt(0) == '/') {
			// Add # to the href attribute
			href = '#' + href;
		} else if (!href || href.length < 2 || href.slice(0, 2) != '#/') {
			throw Error('Invalid value for "href" attribute: ' + href);
		}

		node.setAttribute('href', href);

		node.addEventListener('click', event => {
			// Prevent default anchor onclick behaviour
			event.preventDefault();

			if (!opts.disabled) {
				scrollstateHistoryHandler(event.currentTarget.getAttribute('href'));
			}
		});
	}

	// Internal function that ensures the argument of the link action is always an object
	function linkOpts(val) {
		if (val && typeof val == 'string') {
			return { href: val };
		} else {
			return val || {};
		}
	}

	/**
	 * The handler attached to an anchor tag responsible for updating the
	 * current history state with the current scroll state
	 *
	 * @param {string} href - Destination
	 */
	function scrollstateHistoryHandler(href) {
		// Setting the url (3rd arg) to href will break clicking for reasons, so don't try to do that
		history.replaceState(
			{
				...history.state,
				__svelte_spa_router_scrollX: window.scrollX,
				__svelte_spa_router_scrollY: window.scrollY
			},
			undefined
		);

		// This will force an update as desired, but this time our scroll state will be attached
		window.location.hash = href;
	}

	function instance$b($$self, $$props, $$invalidate) {
		let { $$slots: slots = {}, $$scope } = $$props;
		validate_slots('Router', slots, []);
		let { routes = {} } = $$props;
		let { prefix = '' } = $$props;
		let { restoreScrollState = false } = $$props;

		/**
	 * Container for a route: path, component
	 */
		class RouteItem {
			/**
	 * Initializes the object and creates a regular expression from the path, using regexparam.
	 *
	 * @param {string} path - Path to the route (must start with '/' or '*')
	 * @param {SvelteComponent|WrappedComponent} component - Svelte component for the route, optionally wrapped
	 */
			constructor(path, component) {
				if (!component || typeof component != 'function' && (typeof component != 'object' || component._sveltesparouter !== true)) {
					throw Error('Invalid component object');
				}

				// Path must be a regular or expression, or a string starting with '/' or '*'
				if (!path || typeof path == 'string' && (path.length < 1 || path.charAt(0) != '/' && path.charAt(0) != '*') || typeof path == 'object' && !(path instanceof RegExp)) {
					throw Error('Invalid value for "path" argument - strings must start with / or *');
				}

				const { pattern, keys } = parse(path);
				this.path = path;

				// Check if the component is wrapped and we have conditions
				if (typeof component == 'object' && component._sveltesparouter === true) {
					this.component = component.component;
					this.conditions = component.conditions || [];
					this.userData = component.userData;
					this.props = component.props || {};
				} else {
					// Convert the component to a function that returns a Promise, to normalize it
					this.component = () => Promise.resolve(component);

					this.conditions = [];
					this.props = {};
				}

				this._pattern = pattern;
				this._keys = keys;
			}

			/**
	 * Checks if `path` matches the current route.
	 * If there's a match, will return the list of parameters from the URL (if any).
	 * In case of no match, the method will return `null`.
	 *
	 * @param {string} path - Path to test
	 * @returns {null|Object.<string, string>} List of paramters from the URL if there's a match, or `null` otherwise.
	 */
			match(path) {
				// If there's a prefix, check if it matches the start of the path.
				// If not, bail early, else remove it before we run the matching.
				if (prefix) {
					if (typeof prefix == 'string') {
						if (path.startsWith(prefix)) {
							path = path.substr(prefix.length) || '/';
						} else {
							return null;
						}
					} else if (prefix instanceof RegExp) {
						const match = path.match(prefix);

						if (match && match[0]) {
							path = path.substr(match[0].length) || '/';
						} else {
							return null;
						}
					}
				}

				// Check if the pattern matches
				const matches = this._pattern.exec(path);

				if (matches === null) {
					return null;
				}

				// If the input was a regular expression, this._keys would be false, so return matches as is
				if (this._keys === false) {
					return matches;
				}

				const out = {};
				let i = 0;

				while (i < this._keys.length) {
					// In the match parameters, URL-decode all values
					try {
						out[this._keys[i]] = decodeURIComponent(matches[i + 1] || '') || null;
					} catch(e) {
						out[this._keys[i]] = null;
					}

					i++;
				}

				return out;
			}

			/**
	 * Dictionary with route details passed to the pre-conditions functions, as well as the `routeLoading`, `routeLoaded` and `conditionsFailed` events
	 * @typedef {Object} RouteDetail
	 * @property {string|RegExp} route - Route matched as defined in the route definition (could be a string or a reguar expression object)
	 * @property {string} location - Location path
	 * @property {string} querystring - Querystring from the hash
	 * @property {object} [userData] - Custom data passed by the user
	 * @property {SvelteComponent} [component] - Svelte component (only in `routeLoaded` events)
	 * @property {string} [name] - Name of the Svelte component (only in `routeLoaded` events)
	 */
			/**
	 * Executes all conditions (if any) to control whether the route can be shown. Conditions are executed in the order they are defined, and if a condition fails, the following ones aren't executed.
	 * 
	 * @param {RouteDetail} detail - Route detail
	 * @returns {boolean} Returns true if all the conditions succeeded
	 */
			async checkConditions(detail) {
				for (let i = 0; i < this.conditions.length; i++) {
					if (!await this.conditions[i](detail)) {
						return false;
					}
				}

				return true;
			}
		}

		// Set up all routes
		const routesList = [];

		if (routes instanceof Map) {
			// If it's a map, iterate on it right away
			routes.forEach((route, path) => {
				routesList.push(new RouteItem(path, route));
			});
		} else {
			// We have an object, so iterate on its own properties
			Object.keys(routes).forEach(path => {
				routesList.push(new RouteItem(path, routes[path]));
			});
		}

		// Props for the component to render
		let component = null;

		let componentParams = null;
		let props = {};

		// Event dispatcher from Svelte
		const dispatch = createEventDispatcher();

		// Just like dispatch, but executes on the next iteration of the event loop
		async function dispatchNextTick(name, detail) {
			// Execute this code when the current call stack is complete
			await tick();

			dispatch(name, detail);
		}

		// If this is set, then that means we have popped into this var the state of our last scroll position
		let previousScrollState = null;

		let popStateChanged = null;

		if (restoreScrollState) {
			popStateChanged = event => {
				// If this event was from our history.replaceState, event.state will contain
				// our scroll history. Otherwise, event.state will be null (like on forward
				// navigation)
				if (event.state && (event.state.__svelte_spa_router_scrollY || event.state.__svelte_spa_router_scrollX)) {
					previousScrollState = event.state;
				} else {
					previousScrollState = null;
				}
			};

			// This is removed in the destroy() invocation below
			window.addEventListener('popstate', popStateChanged);

			afterUpdate(() => {
				restoreScroll(previousScrollState);
			});
		}

		// Always have the latest value of loc
		let lastLoc = null;

		// Current object of the component loaded
		let componentObj = null;

		// Handle hash change events
		// Listen to changes in the $loc store and update the page
		// Do not use the $: syntax because it gets triggered by too many things
		const unsubscribeLoc = loc.subscribe(async newLoc => {
			lastLoc = newLoc;

			// Find a route matching the location
			let i = 0;

			while (i < routesList.length) {
				const match = routesList[i].match(newLoc.location);

				if (!match) {
					i++;
					continue;
				}

				const detail = {
					route: routesList[i].path,
					location: newLoc.location,
					querystring: newLoc.querystring,
					userData: routesList[i].userData,
					params: match && typeof match == 'object' && Object.keys(match).length
					? match
					: null
				};

				// Check if the route can be loaded - if all conditions succeed
				if (!await routesList[i].checkConditions(detail)) {
					// Don't display anything
					$$invalidate(0, component = null);

					componentObj = null;

					// Trigger an event to notify the user, then exit
					dispatchNextTick('conditionsFailed', detail);

					return;
				}

				// Trigger an event to alert that we're loading the route
				// We need to clone the object on every event invocation so we don't risk the object to be modified in the next tick
				dispatchNextTick('routeLoading', Object.assign({}, detail));

				// If there's a component to show while we're loading the route, display it
				const obj = routesList[i].component;

				// Do not replace the component if we're loading the same one as before, to avoid the route being unmounted and re-mounted
				if (componentObj != obj) {
					if (obj.loading) {
						$$invalidate(0, component = obj.loading);
						componentObj = obj;
						$$invalidate(1, componentParams = obj.loadingParams);
						$$invalidate(2, props = {});

						// Trigger the routeLoaded event for the loading component
						// Create a copy of detail so we don't modify the object for the dynamic route (and the dynamic route doesn't modify our object too)
						dispatchNextTick('routeLoaded', Object.assign({}, detail, {
							component,
							name: component.name,
							params: componentParams
						}));
					} else {
						$$invalidate(0, component = null);
						componentObj = null;
					}

					// Invoke the Promise
					const loaded = await obj();

					// Now that we're here, after the promise resolved, check if we still want this component, as the user might have navigated to another page in the meanwhile
					if (newLoc != lastLoc) {
						// Don't update the component, just exit
						return;
					}

					// If there is a "default" property, which is used by async routes, then pick that
					$$invalidate(0, component = loaded && loaded.default || loaded);

					componentObj = obj;
				}

				// Set componentParams only if we have a match, to avoid a warning similar to `<Component> was created with unknown prop 'params'`
				// Of course, this assumes that developers always add a "params" prop when they are expecting parameters
				if (match && typeof match == 'object' && Object.keys(match).length) {
					$$invalidate(1, componentParams = match);
				} else {
					$$invalidate(1, componentParams = null);
				}

				// Set static props, if any
				$$invalidate(2, props = routesList[i].props);

				// Dispatch the routeLoaded event then exit
				// We need to clone the object on every event invocation so we don't risk the object to be modified in the next tick
				dispatchNextTick('routeLoaded', Object.assign({}, detail, {
					component,
					name: component.name,
					params: componentParams
				})).then(() => {
					params.set(componentParams);
				});

				return;
			}

			// If we're still here, there was no match, so show the empty component
			$$invalidate(0, component = null);

			componentObj = null;
			params.set(undefined);
		});

		onDestroy(() => {
			unsubscribeLoc();
			popStateChanged && window.removeEventListener('popstate', popStateChanged);
		});

		const writable_props = ['routes', 'prefix', 'restoreScrollState'];

		Object_1.keys($$props).forEach(key => {
			if (!~writable_props.indexOf(key) && key.slice(0, 2) !== '$$' && key !== 'slot') console_1$1.warn(`<Router> was created with unknown prop '${key}'`);
		});

		function routeEvent_handler(event) {
			bubble.call(this, $$self, event);
		}

		function routeEvent_handler_1(event) {
			bubble.call(this, $$self, event);
		}

		$$self.$$set = $$props => {
			if ('routes' in $$props) $$invalidate(3, routes = $$props.routes);
			if ('prefix' in $$props) $$invalidate(4, prefix = $$props.prefix);
			if ('restoreScrollState' in $$props) $$invalidate(5, restoreScrollState = $$props.restoreScrollState);
		};

		$$self.$capture_state = () => ({
			readable,
			writable,
			derived,
			tick,
			getLocation,
			loc,
			location,
			querystring,
			params,
			push,
			pop,
			replace,
			link: link$1,
			restoreScroll,
			updateLink,
			linkOpts,
			scrollstateHistoryHandler,
			onDestroy,
			createEventDispatcher,
			afterUpdate,
			parse,
			routes,
			prefix,
			restoreScrollState,
			RouteItem,
			routesList,
			component,
			componentParams,
			props,
			dispatch,
			dispatchNextTick,
			previousScrollState,
			popStateChanged,
			lastLoc,
			componentObj,
			unsubscribeLoc
		});

		$$self.$inject_state = $$props => {
			if ('routes' in $$props) $$invalidate(3, routes = $$props.routes);
			if ('prefix' in $$props) $$invalidate(4, prefix = $$props.prefix);
			if ('restoreScrollState' in $$props) $$invalidate(5, restoreScrollState = $$props.restoreScrollState);
			if ('component' in $$props) $$invalidate(0, component = $$props.component);
			if ('componentParams' in $$props) $$invalidate(1, componentParams = $$props.componentParams);
			if ('props' in $$props) $$invalidate(2, props = $$props.props);
			if ('previousScrollState' in $$props) previousScrollState = $$props.previousScrollState;
			if ('popStateChanged' in $$props) popStateChanged = $$props.popStateChanged;
			if ('lastLoc' in $$props) lastLoc = $$props.lastLoc;
			if ('componentObj' in $$props) componentObj = $$props.componentObj;
		};

		if ($$props && "$$inject" in $$props) {
			$$self.$inject_state($$props.$$inject);
		}

		$$self.$$.update = () => {
			if ($$self.$$.dirty & /*restoreScrollState*/ 32) {
				// Update history.scrollRestoration depending on restoreScrollState
				history.scrollRestoration = restoreScrollState ? 'manual' : 'auto';
			}
		};

		return [
			component,
			componentParams,
			props,
			routes,
			prefix,
			restoreScrollState,
			routeEvent_handler,
			routeEvent_handler_1
		];
	}

	class Router extends SvelteComponentDev {
		constructor(options) {
			super(options);

			init(this, options, instance$b, create_fragment$b, safe_not_equal, {
				routes: 3,
				prefix: 4,
				restoreScrollState: 5
			});

			dispatch_dev("SvelteRegisterComponent", {
				component: this,
				tagName: "Router",
				options,
				id: create_fragment$b.name
			});
		}

		get routes() {
			throw new Error_1$1("<Router>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
		}

		set routes(value) {
			throw new Error_1$1("<Router>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
		}

		get prefix() {
			throw new Error_1$1("<Router>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
		}

		set prefix(value) {
			throw new Error_1$1("<Router>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
		}

		get restoreScrollState() {
			throw new Error_1$1("<Router>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
		}

		set restoreScrollState(value) {
			throw new Error_1$1("<Router>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
		}
	}

	/**
	 * marked v15.0.12 - a markdown parser
	 * Copyright (c) 2011-2025, Christopher Jeffrey. (MIT Licensed)
	 * https://github.com/markedjs/marked
	 */

	/**
	 * DO NOT EDIT THIS FILE
	 * The code in this file is generated from files in ./src/
	 */


	// src/defaults.ts
	function _getDefaults() {
	  return {
	    async: false,
	    breaks: false,
	    extensions: null,
	    gfm: true,
	    hooks: null,
	    pedantic: false,
	    renderer: null,
	    silent: false,
	    tokenizer: null,
	    walkTokens: null
	  };
	}
	var _defaults = _getDefaults();
	function changeDefaults(newDefaults) {
	  _defaults = newDefaults;
	}

	// src/rules.ts
	var noopTest = { exec: () => null };
	function edit(regex, opt = "") {
	  let source = typeof regex === "string" ? regex : regex.source;
	  const obj = {
	    replace: (name, val) => {
	      let valSource = typeof val === "string" ? val : val.source;
	      valSource = valSource.replace(other.caret, "$1");
	      source = source.replace(name, valSource);
	      return obj;
	    },
	    getRegex: () => {
	      return new RegExp(source, opt);
	    }
	  };
	  return obj;
	}
	var other = {
	  codeRemoveIndent: /^(?: {1,4}| {0,3}\t)/gm,
	  outputLinkReplace: /\\([\[\]])/g,
	  indentCodeCompensation: /^(\s+)(?:```)/,
	  beginningSpace: /^\s+/,
	  endingHash: /#$/,
	  startingSpaceChar: /^ /,
	  endingSpaceChar: / $/,
	  nonSpaceChar: /[^ ]/,
	  newLineCharGlobal: /\n/g,
	  tabCharGlobal: /\t/g,
	  multipleSpaceGlobal: /\s+/g,
	  blankLine: /^[ \t]*$/,
	  doubleBlankLine: /\n[ \t]*\n[ \t]*$/,
	  blockquoteStart: /^ {0,3}>/,
	  blockquoteSetextReplace: /\n {0,3}((?:=+|-+) *)(?=\n|$)/g,
	  blockquoteSetextReplace2: /^ {0,3}>[ \t]?/gm,
	  listReplaceTabs: /^\t+/,
	  listReplaceNesting: /^ {1,4}(?=( {4})*[^ ])/g,
	  listIsTask: /^\[[ xX]\] /,
	  listReplaceTask: /^\[[ xX]\] +/,
	  anyLine: /\n.*\n/,
	  hrefBrackets: /^<(.*)>$/,
	  tableDelimiter: /[:|]/,
	  tableAlignChars: /^\||\| *$/g,
	  tableRowBlankLine: /\n[ \t]*$/,
	  tableAlignRight: /^ *-+: *$/,
	  tableAlignCenter: /^ *:-+: *$/,
	  tableAlignLeft: /^ *:-+ *$/,
	  startATag: /^<a /i,
	  endATag: /^<\/a>/i,
	  startPreScriptTag: /^<(pre|code|kbd|script)(\s|>)/i,
	  endPreScriptTag: /^<\/(pre|code|kbd|script)(\s|>)/i,
	  startAngleBracket: /^</,
	  endAngleBracket: />$/,
	  pedanticHrefTitle: /^([^'"]*[^\s])\s+(['"])(.*)\2/,
	  unicodeAlphaNumeric: /[\p{L}\p{N}]/u,
	  escapeTest: /[&<>"']/,
	  escapeReplace: /[&<>"']/g,
	  escapeTestNoEncode: /[<>"']|&(?!(#\d{1,7}|#[Xx][a-fA-F0-9]{1,6}|\w+);)/,
	  escapeReplaceNoEncode: /[<>"']|&(?!(#\d{1,7}|#[Xx][a-fA-F0-9]{1,6}|\w+);)/g,
	  unescapeTest: /&(#(?:\d+)|(?:#x[0-9A-Fa-f]+)|(?:\w+));?/ig,
	  caret: /(^|[^\[])\^/g,
	  percentDecode: /%25/g,
	  findPipe: /\|/g,
	  splitPipe: / \|/,
	  slashPipe: /\\\|/g,
	  carriageReturn: /\r\n|\r/g,
	  spaceLine: /^ +$/gm,
	  notSpaceStart: /^\S*/,
	  endingNewline: /\n$/,
	  listItemRegex: (bull) => new RegExp(`^( {0,3}${bull})((?:[	 ][^\\n]*)?(?:\\n|$))`),
	  nextBulletRegex: (indent) => new RegExp(`^ {0,${Math.min(3, indent - 1)}}(?:[*+-]|\\d{1,9}[.)])((?:[ 	][^\\n]*)?(?:\\n|$))`),
	  hrRegex: (indent) => new RegExp(`^ {0,${Math.min(3, indent - 1)}}((?:- *){3,}|(?:_ *){3,}|(?:\\* *){3,})(?:\\n+|$)`),
	  fencesBeginRegex: (indent) => new RegExp(`^ {0,${Math.min(3, indent - 1)}}(?:\`\`\`|~~~)`),
	  headingBeginRegex: (indent) => new RegExp(`^ {0,${Math.min(3, indent - 1)}}#`),
	  htmlBeginRegex: (indent) => new RegExp(`^ {0,${Math.min(3, indent - 1)}}<(?:[a-z].*>|!--)`, "i")
	};
	var newline = /^(?:[ \t]*(?:\n|$))+/;
	var blockCode = /^((?: {4}| {0,3}\t)[^\n]+(?:\n(?:[ \t]*(?:\n|$))*)?)+/;
	var fences = /^ {0,3}(`{3,}(?=[^`\n]*(?:\n|$))|~{3,})([^\n]*)(?:\n|$)(?:|([\s\S]*?)(?:\n|$))(?: {0,3}\1[~`]* *(?=\n|$)|$)/;
	var hr = /^ {0,3}((?:-[\t ]*){3,}|(?:_[ \t]*){3,}|(?:\*[ \t]*){3,})(?:\n+|$)/;
	var heading = /^ {0,3}(#{1,6})(?=\s|$)(.*)(?:\n+|$)/;
	var bullet = /(?:[*+-]|\d{1,9}[.)])/;
	var lheadingCore = /^(?!bull |blockCode|fences|blockquote|heading|html|table)((?:.|\n(?!\s*?\n|bull |blockCode|fences|blockquote|heading|html|table))+?)\n {0,3}(=+|-+) *(?:\n+|$)/;
	var lheading = edit(lheadingCore).replace(/bull/g, bullet).replace(/blockCode/g, /(?: {4}| {0,3}\t)/).replace(/fences/g, / {0,3}(?:`{3,}|~{3,})/).replace(/blockquote/g, / {0,3}>/).replace(/heading/g, / {0,3}#{1,6}/).replace(/html/g, / {0,3}<[^\n>]+>\n/).replace(/\|table/g, "").getRegex();
	var lheadingGfm = edit(lheadingCore).replace(/bull/g, bullet).replace(/blockCode/g, /(?: {4}| {0,3}\t)/).replace(/fences/g, / {0,3}(?:`{3,}|~{3,})/).replace(/blockquote/g, / {0,3}>/).replace(/heading/g, / {0,3}#{1,6}/).replace(/html/g, / {0,3}<[^\n>]+>\n/).replace(/table/g, / {0,3}\|?(?:[:\- ]*\|)+[\:\- ]*\n/).getRegex();
	var _paragraph = /^([^\n]+(?:\n(?!hr|heading|lheading|blockquote|fences|list|html|table| +\n)[^\n]+)*)/;
	var blockText = /^[^\n]+/;
	var _blockLabel = /(?!\s*\])(?:\\.|[^\[\]\\])+/;
	var def = edit(/^ {0,3}\[(label)\]: *(?:\n[ \t]*)?([^<\s][^\s]*|<.*?>)(?:(?: +(?:\n[ \t]*)?| *\n[ \t]*)(title))? *(?:\n+|$)/).replace("label", _blockLabel).replace("title", /(?:"(?:\\"?|[^"\\])*"|'[^'\n]*(?:\n[^'\n]+)*\n?'|\([^()]*\))/).getRegex();
	var list = edit(/^( {0,3}bull)([ \t][^\n]+?)?(?:\n|$)/).replace(/bull/g, bullet).getRegex();
	var _tag = "address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h[1-6]|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|meta|nav|noframes|ol|optgroup|option|p|param|search|section|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul";
	var _comment = /<!--(?:-?>|[\s\S]*?(?:-->|$))/;
	var html = edit(
	  "^ {0,3}(?:<(script|pre|style|textarea)[\\s>][\\s\\S]*?(?:</\\1>[^\\n]*\\n+|$)|comment[^\\n]*(\\n+|$)|<\\?[\\s\\S]*?(?:\\?>\\n*|$)|<![A-Z][\\s\\S]*?(?:>\\n*|$)|<!\\[CDATA\\[[\\s\\S]*?(?:\\]\\]>\\n*|$)|</?(tag)(?: +|\\n|/?>)[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$)|<(?!script|pre|style|textarea)([a-z][\\w-]*)(?:attribute)*? */?>(?=[ \\t]*(?:\\n|$))[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$)|</(?!script|pre|style|textarea)[a-z][\\w-]*\\s*>(?=[ \\t]*(?:\\n|$))[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$))",
	  "i"
	).replace("comment", _comment).replace("tag", _tag).replace("attribute", / +[a-zA-Z:_][\w.:-]*(?: *= *"[^"\n]*"| *= *'[^'\n]*'| *= *[^\s"'=<>`]+)?/).getRegex();
	var paragraph = edit(_paragraph).replace("hr", hr).replace("heading", " {0,3}#{1,6}(?:\\s|$)").replace("|lheading", "").replace("|table", "").replace("blockquote", " {0,3}>").replace("fences", " {0,3}(?:`{3,}(?=[^`\\n]*\\n)|~{3,})[^\\n]*\\n").replace("list", " {0,3}(?:[*+-]|1[.)]) ").replace("html", "</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag", _tag).getRegex();
	var blockquote = edit(/^( {0,3}> ?(paragraph|[^\n]*)(?:\n|$))+/).replace("paragraph", paragraph).getRegex();
	var blockNormal = {
	  blockquote,
	  code: blockCode,
	  def,
	  fences,
	  heading,
	  hr,
	  html,
	  lheading,
	  list,
	  newline,
	  paragraph,
	  table: noopTest,
	  text: blockText
	};
	var gfmTable = edit(
	  "^ *([^\\n ].*)\\n {0,3}((?:\\| *)?:?-+:? *(?:\\| *:?-+:? *)*(?:\\| *)?)(?:\\n((?:(?! *\\n|hr|heading|blockquote|code|fences|list|html).*(?:\\n|$))*)\\n*|$)"
	).replace("hr", hr).replace("heading", " {0,3}#{1,6}(?:\\s|$)").replace("blockquote", " {0,3}>").replace("code", "(?: {4}| {0,3}	)[^\\n]").replace("fences", " {0,3}(?:`{3,}(?=[^`\\n]*\\n)|~{3,})[^\\n]*\\n").replace("list", " {0,3}(?:[*+-]|1[.)]) ").replace("html", "</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag", _tag).getRegex();
	var blockGfm = {
	  ...blockNormal,
	  lheading: lheadingGfm,
	  table: gfmTable,
	  paragraph: edit(_paragraph).replace("hr", hr).replace("heading", " {0,3}#{1,6}(?:\\s|$)").replace("|lheading", "").replace("table", gfmTable).replace("blockquote", " {0,3}>").replace("fences", " {0,3}(?:`{3,}(?=[^`\\n]*\\n)|~{3,})[^\\n]*\\n").replace("list", " {0,3}(?:[*+-]|1[.)]) ").replace("html", "</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag", _tag).getRegex()
	};
	var blockPedantic = {
	  ...blockNormal,
	  html: edit(
	    `^ *(?:comment *(?:\\n|\\s*$)|<(tag)[\\s\\S]+?</\\1> *(?:\\n{2,}|\\s*$)|<tag(?:"[^"]*"|'[^']*'|\\s[^'"/>\\s]*)*?/?> *(?:\\n{2,}|\\s*$))`
	  ).replace("comment", _comment).replace(/tag/g, "(?!(?:a|em|strong|small|s|cite|q|dfn|abbr|data|time|code|var|samp|kbd|sub|sup|i|b|u|mark|ruby|rt|rp|bdi|bdo|span|br|wbr|ins|del|img)\\b)\\w+(?!:|[^\\w\\s@]*@)\\b").getRegex(),
	  def: /^ *\[([^\]]+)\]: *<?([^\s>]+)>?(?: +(["(][^\n]+[")]))? *(?:\n+|$)/,
	  heading: /^(#{1,6})(.*)(?:\n+|$)/,
	  fences: noopTest,
	  // fences not supported
	  lheading: /^(.+?)\n {0,3}(=+|-+) *(?:\n+|$)/,
	  paragraph: edit(_paragraph).replace("hr", hr).replace("heading", " *#{1,6} *[^\n]").replace("lheading", lheading).replace("|table", "").replace("blockquote", " {0,3}>").replace("|fences", "").replace("|list", "").replace("|html", "").replace("|tag", "").getRegex()
	};
	var escape = /^\\([!"#$%&'()*+,\-./:;<=>?@\[\]\\^_`{|}~])/;
	var inlineCode = /^(`+)([^`]|[^`][\s\S]*?[^`])\1(?!`)/;
	var br = /^( {2,}|\\)\n(?!\s*$)/;
	var inlineText = /^(`+|[^`])(?:(?= {2,}\n)|[\s\S]*?(?:(?=[\\<!\[`*_]|\b_|$)|[^ ](?= {2,}\n)))/;
	var _punctuation = /[\p{P}\p{S}]/u;
	var _punctuationOrSpace = /[\s\p{P}\p{S}]/u;
	var _notPunctuationOrSpace = /[^\s\p{P}\p{S}]/u;
	var punctuation = edit(/^((?![*_])punctSpace)/, "u").replace(/punctSpace/g, _punctuationOrSpace).getRegex();
	var _punctuationGfmStrongEm = /(?!~)[\p{P}\p{S}]/u;
	var _punctuationOrSpaceGfmStrongEm = /(?!~)[\s\p{P}\p{S}]/u;
	var _notPunctuationOrSpaceGfmStrongEm = /(?:[^\s\p{P}\p{S}]|~)/u;
	var blockSkip = /\[[^[\]]*?\]\((?:\\.|[^\\\(\)]|\((?:\\.|[^\\\(\)])*\))*\)|`[^`]*?`|<[^<>]*?>/g;
	var emStrongLDelimCore = /^(?:\*+(?:((?!\*)punct)|[^\s*]))|^_+(?:((?!_)punct)|([^\s_]))/;
	var emStrongLDelim = edit(emStrongLDelimCore, "u").replace(/punct/g, _punctuation).getRegex();
	var emStrongLDelimGfm = edit(emStrongLDelimCore, "u").replace(/punct/g, _punctuationGfmStrongEm).getRegex();
	var emStrongRDelimAstCore = "^[^_*]*?__[^_*]*?\\*[^_*]*?(?=__)|[^*]+(?=[^*])|(?!\\*)punct(\\*+)(?=[\\s]|$)|notPunctSpace(\\*+)(?!\\*)(?=punctSpace|$)|(?!\\*)punctSpace(\\*+)(?=notPunctSpace)|[\\s](\\*+)(?!\\*)(?=punct)|(?!\\*)punct(\\*+)(?!\\*)(?=punct)|notPunctSpace(\\*+)(?=notPunctSpace)";
	var emStrongRDelimAst = edit(emStrongRDelimAstCore, "gu").replace(/notPunctSpace/g, _notPunctuationOrSpace).replace(/punctSpace/g, _punctuationOrSpace).replace(/punct/g, _punctuation).getRegex();
	var emStrongRDelimAstGfm = edit(emStrongRDelimAstCore, "gu").replace(/notPunctSpace/g, _notPunctuationOrSpaceGfmStrongEm).replace(/punctSpace/g, _punctuationOrSpaceGfmStrongEm).replace(/punct/g, _punctuationGfmStrongEm).getRegex();
	var emStrongRDelimUnd = edit(
	  "^[^_*]*?\\*\\*[^_*]*?_[^_*]*?(?=\\*\\*)|[^_]+(?=[^_])|(?!_)punct(_+)(?=[\\s]|$)|notPunctSpace(_+)(?!_)(?=punctSpace|$)|(?!_)punctSpace(_+)(?=notPunctSpace)|[\\s](_+)(?!_)(?=punct)|(?!_)punct(_+)(?!_)(?=punct)",
	  "gu"
	).replace(/notPunctSpace/g, _notPunctuationOrSpace).replace(/punctSpace/g, _punctuationOrSpace).replace(/punct/g, _punctuation).getRegex();
	var anyPunctuation = edit(/\\(punct)/, "gu").replace(/punct/g, _punctuation).getRegex();
	var autolink = edit(/^<(scheme:[^\s\x00-\x1f<>]*|email)>/).replace("scheme", /[a-zA-Z][a-zA-Z0-9+.-]{1,31}/).replace("email", /[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+(@)[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+(?![-_])/).getRegex();
	var _inlineComment = edit(_comment).replace("(?:-->|$)", "-->").getRegex();
	var tag = edit(
	  "^comment|^</[a-zA-Z][\\w:-]*\\s*>|^<[a-zA-Z][\\w-]*(?:attribute)*?\\s*/?>|^<\\?[\\s\\S]*?\\?>|^<![a-zA-Z]+\\s[\\s\\S]*?>|^<!\\[CDATA\\[[\\s\\S]*?\\]\\]>"
	).replace("comment", _inlineComment).replace("attribute", /\s+[a-zA-Z:_][\w.:-]*(?:\s*=\s*"[^"]*"|\s*=\s*'[^']*'|\s*=\s*[^\s"'=<>`]+)?/).getRegex();
	var _inlineLabel = /(?:\[(?:\\.|[^\[\]\\])*\]|\\.|`[^`]*`|[^\[\]\\`])*?/;
	var link = edit(/^!?\[(label)\]\(\s*(href)(?:(?:[ \t]*(?:\n[ \t]*)?)(title))?\s*\)/).replace("label", _inlineLabel).replace("href", /<(?:\\.|[^\n<>\\])+>|[^ \t\n\x00-\x1f]*/).replace("title", /"(?:\\"?|[^"\\])*"|'(?:\\'?|[^'\\])*'|\((?:\\\)?|[^)\\])*\)/).getRegex();
	var reflink = edit(/^!?\[(label)\]\[(ref)\]/).replace("label", _inlineLabel).replace("ref", _blockLabel).getRegex();
	var nolink = edit(/^!?\[(ref)\](?:\[\])?/).replace("ref", _blockLabel).getRegex();
	var reflinkSearch = edit("reflink|nolink(?!\\()", "g").replace("reflink", reflink).replace("nolink", nolink).getRegex();
	var inlineNormal = {
	  _backpedal: noopTest,
	  // only used for GFM url
	  anyPunctuation,
	  autolink,
	  blockSkip,
	  br,
	  code: inlineCode,
	  del: noopTest,
	  emStrongLDelim,
	  emStrongRDelimAst,
	  emStrongRDelimUnd,
	  escape,
	  link,
	  nolink,
	  punctuation,
	  reflink,
	  reflinkSearch,
	  tag,
	  text: inlineText,
	  url: noopTest
	};
	var inlinePedantic = {
	  ...inlineNormal,
	  link: edit(/^!?\[(label)\]\((.*?)\)/).replace("label", _inlineLabel).getRegex(),
	  reflink: edit(/^!?\[(label)\]\s*\[([^\]]*)\]/).replace("label", _inlineLabel).getRegex()
	};
	var inlineGfm = {
	  ...inlineNormal,
	  emStrongRDelimAst: emStrongRDelimAstGfm,
	  emStrongLDelim: emStrongLDelimGfm,
	  url: edit(/^((?:ftp|https?):\/\/|www\.)(?:[a-zA-Z0-9\-]+\.?)+[^\s<]*|^email/, "i").replace("email", /[A-Za-z0-9._+-]+(@)[a-zA-Z0-9-_]+(?:\.[a-zA-Z0-9-_]*[a-zA-Z0-9])+(?![-_])/).getRegex(),
	  _backpedal: /(?:[^?!.,:;*_'"~()&]+|\([^)]*\)|&(?![a-zA-Z0-9]+;$)|[?!.,:;*_'"~)]+(?!$))+/,
	  del: /^(~~?)(?=[^\s~])((?:\\.|[^\\])*?(?:\\.|[^\s~\\]))\1(?=[^~]|$)/,
	  text: /^([`~]+|[^`~])(?:(?= {2,}\n)|(?=[a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-]+@)|[\s\S]*?(?:(?=[\\<!\[`*~_]|\b_|https?:\/\/|ftp:\/\/|www\.|$)|[^ ](?= {2,}\n)|[^a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-](?=[a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-]+@)))/
	};
	var inlineBreaks = {
	  ...inlineGfm,
	  br: edit(br).replace("{2,}", "*").getRegex(),
	  text: edit(inlineGfm.text).replace("\\b_", "\\b_| {2,}\\n").replace(/\{2,\}/g, "*").getRegex()
	};
	var block = {
	  normal: blockNormal,
	  gfm: blockGfm,
	  pedantic: blockPedantic
	};
	var inline = {
	  normal: inlineNormal,
	  gfm: inlineGfm,
	  breaks: inlineBreaks,
	  pedantic: inlinePedantic
	};

	// src/helpers.ts
	var escapeReplacements = {
	  "&": "&amp;",
	  "<": "&lt;",
	  ">": "&gt;",
	  '"': "&quot;",
	  "'": "&#39;"
	};
	var getEscapeReplacement = (ch) => escapeReplacements[ch];
	function escape2(html2, encode) {
	  if (encode) {
	    if (other.escapeTest.test(html2)) {
	      return html2.replace(other.escapeReplace, getEscapeReplacement);
	    }
	  } else {
	    if (other.escapeTestNoEncode.test(html2)) {
	      return html2.replace(other.escapeReplaceNoEncode, getEscapeReplacement);
	    }
	  }
	  return html2;
	}
	function cleanUrl(href) {
	  try {
	    href = encodeURI(href).replace(other.percentDecode, "%");
	  } catch {
	    return null;
	  }
	  return href;
	}
	function splitCells(tableRow, count) {
	  const row = tableRow.replace(other.findPipe, (match, offset, str) => {
	    let escaped = false;
	    let curr = offset;
	    while (--curr >= 0 && str[curr] === "\\") escaped = !escaped;
	    if (escaped) {
	      return "|";
	    } else {
	      return " |";
	    }
	  }), cells = row.split(other.splitPipe);
	  let i = 0;
	  if (!cells[0].trim()) {
	    cells.shift();
	  }
	  if (cells.length > 0 && !cells.at(-1)?.trim()) {
	    cells.pop();
	  }
	  if (count) {
	    if (cells.length > count) {
	      cells.splice(count);
	    } else {
	      while (cells.length < count) cells.push("");
	    }
	  }
	  for (; i < cells.length; i++) {
	    cells[i] = cells[i].trim().replace(other.slashPipe, "|");
	  }
	  return cells;
	}
	function rtrim(str, c, invert) {
	  const l = str.length;
	  if (l === 0) {
	    return "";
	  }
	  let suffLen = 0;
	  while (suffLen < l) {
	    const currChar = str.charAt(l - suffLen - 1);
	    if (currChar === c && !invert) {
	      suffLen++;
	    } else if (currChar !== c && invert) {
	      suffLen++;
	    } else {
	      break;
	    }
	  }
	  return str.slice(0, l - suffLen);
	}
	function findClosingBracket(str, b) {
	  if (str.indexOf(b[1]) === -1) {
	    return -1;
	  }
	  let level = 0;
	  for (let i = 0; i < str.length; i++) {
	    if (str[i] === "\\") {
	      i++;
	    } else if (str[i] === b[0]) {
	      level++;
	    } else if (str[i] === b[1]) {
	      level--;
	      if (level < 0) {
	        return i;
	      }
	    }
	  }
	  if (level > 0) {
	    return -2;
	  }
	  return -1;
	}

	// src/Tokenizer.ts
	function outputLink(cap, link2, raw, lexer2, rules) {
	  const href = link2.href;
	  const title = link2.title || null;
	  const text = cap[1].replace(rules.other.outputLinkReplace, "$1");
	  lexer2.state.inLink = true;
	  const token = {
	    type: cap[0].charAt(0) === "!" ? "image" : "link",
	    raw,
	    href,
	    title,
	    text,
	    tokens: lexer2.inlineTokens(text)
	  };
	  lexer2.state.inLink = false;
	  return token;
	}
	function indentCodeCompensation(raw, text, rules) {
	  const matchIndentToCode = raw.match(rules.other.indentCodeCompensation);
	  if (matchIndentToCode === null) {
	    return text;
	  }
	  const indentToCode = matchIndentToCode[1];
	  return text.split("\n").map((node) => {
	    const matchIndentInNode = node.match(rules.other.beginningSpace);
	    if (matchIndentInNode === null) {
	      return node;
	    }
	    const [indentInNode] = matchIndentInNode;
	    if (indentInNode.length >= indentToCode.length) {
	      return node.slice(indentToCode.length);
	    }
	    return node;
	  }).join("\n");
	}
	var _Tokenizer = class {
	  options;
	  rules;
	  // set by the lexer
	  lexer;
	  // set by the lexer
	  constructor(options2) {
	    this.options = options2 || _defaults;
	  }
	  space(src) {
	    const cap = this.rules.block.newline.exec(src);
	    if (cap && cap[0].length > 0) {
	      return {
	        type: "space",
	        raw: cap[0]
	      };
	    }
	  }
	  code(src) {
	    const cap = this.rules.block.code.exec(src);
	    if (cap) {
	      const text = cap[0].replace(this.rules.other.codeRemoveIndent, "");
	      return {
	        type: "code",
	        raw: cap[0],
	        codeBlockStyle: "indented",
	        text: !this.options.pedantic ? rtrim(text, "\n") : text
	      };
	    }
	  }
	  fences(src) {
	    const cap = this.rules.block.fences.exec(src);
	    if (cap) {
	      const raw = cap[0];
	      const text = indentCodeCompensation(raw, cap[3] || "", this.rules);
	      return {
	        type: "code",
	        raw,
	        lang: cap[2] ? cap[2].trim().replace(this.rules.inline.anyPunctuation, "$1") : cap[2],
	        text
	      };
	    }
	  }
	  heading(src) {
	    const cap = this.rules.block.heading.exec(src);
	    if (cap) {
	      let text = cap[2].trim();
	      if (this.rules.other.endingHash.test(text)) {
	        const trimmed = rtrim(text, "#");
	        if (this.options.pedantic) {
	          text = trimmed.trim();
	        } else if (!trimmed || this.rules.other.endingSpaceChar.test(trimmed)) {
	          text = trimmed.trim();
	        }
	      }
	      return {
	        type: "heading",
	        raw: cap[0],
	        depth: cap[1].length,
	        text,
	        tokens: this.lexer.inline(text)
	      };
	    }
	  }
	  hr(src) {
	    const cap = this.rules.block.hr.exec(src);
	    if (cap) {
	      return {
	        type: "hr",
	        raw: rtrim(cap[0], "\n")
	      };
	    }
	  }
	  blockquote(src) {
	    const cap = this.rules.block.blockquote.exec(src);
	    if (cap) {
	      let lines = rtrim(cap[0], "\n").split("\n");
	      let raw = "";
	      let text = "";
	      const tokens = [];
	      while (lines.length > 0) {
	        let inBlockquote = false;
	        const currentLines = [];
	        let i;
	        for (i = 0; i < lines.length; i++) {
	          if (this.rules.other.blockquoteStart.test(lines[i])) {
	            currentLines.push(lines[i]);
	            inBlockquote = true;
	          } else if (!inBlockquote) {
	            currentLines.push(lines[i]);
	          } else {
	            break;
	          }
	        }
	        lines = lines.slice(i);
	        const currentRaw = currentLines.join("\n");
	        const currentText = currentRaw.replace(this.rules.other.blockquoteSetextReplace, "\n    $1").replace(this.rules.other.blockquoteSetextReplace2, "");
	        raw = raw ? `${raw}
${currentRaw}` : currentRaw;
	        text = text ? `${text}
${currentText}` : currentText;
	        const top = this.lexer.state.top;
	        this.lexer.state.top = true;
	        this.lexer.blockTokens(currentText, tokens, true);
	        this.lexer.state.top = top;
	        if (lines.length === 0) {
	          break;
	        }
	        const lastToken = tokens.at(-1);
	        if (lastToken?.type === "code") {
	          break;
	        } else if (lastToken?.type === "blockquote") {
	          const oldToken = lastToken;
	          const newText = oldToken.raw + "\n" + lines.join("\n");
	          const newToken = this.blockquote(newText);
	          tokens[tokens.length - 1] = newToken;
	          raw = raw.substring(0, raw.length - oldToken.raw.length) + newToken.raw;
	          text = text.substring(0, text.length - oldToken.text.length) + newToken.text;
	          break;
	        } else if (lastToken?.type === "list") {
	          const oldToken = lastToken;
	          const newText = oldToken.raw + "\n" + lines.join("\n");
	          const newToken = this.list(newText);
	          tokens[tokens.length - 1] = newToken;
	          raw = raw.substring(0, raw.length - lastToken.raw.length) + newToken.raw;
	          text = text.substring(0, text.length - oldToken.raw.length) + newToken.raw;
	          lines = newText.substring(tokens.at(-1).raw.length).split("\n");
	          continue;
	        }
	      }
	      return {
	        type: "blockquote",
	        raw,
	        tokens,
	        text
	      };
	    }
	  }
	  list(src) {
	    let cap = this.rules.block.list.exec(src);
	    if (cap) {
	      let bull = cap[1].trim();
	      const isordered = bull.length > 1;
	      const list2 = {
	        type: "list",
	        raw: "",
	        ordered: isordered,
	        start: isordered ? +bull.slice(0, -1) : "",
	        loose: false,
	        items: []
	      };
	      bull = isordered ? `\\d{1,9}\\${bull.slice(-1)}` : `\\${bull}`;
	      if (this.options.pedantic) {
	        bull = isordered ? bull : "[*+-]";
	      }
	      const itemRegex = this.rules.other.listItemRegex(bull);
	      let endsWithBlankLine = false;
	      while (src) {
	        let endEarly = false;
	        let raw = "";
	        let itemContents = "";
	        if (!(cap = itemRegex.exec(src))) {
	          break;
	        }
	        if (this.rules.block.hr.test(src)) {
	          break;
	        }
	        raw = cap[0];
	        src = src.substring(raw.length);
	        let line = cap[2].split("\n", 1)[0].replace(this.rules.other.listReplaceTabs, (t) => " ".repeat(3 * t.length));
	        let nextLine = src.split("\n", 1)[0];
	        let blankLine = !line.trim();
	        let indent = 0;
	        if (this.options.pedantic) {
	          indent = 2;
	          itemContents = line.trimStart();
	        } else if (blankLine) {
	          indent = cap[1].length + 1;
	        } else {
	          indent = cap[2].search(this.rules.other.nonSpaceChar);
	          indent = indent > 4 ? 1 : indent;
	          itemContents = line.slice(indent);
	          indent += cap[1].length;
	        }
	        if (blankLine && this.rules.other.blankLine.test(nextLine)) {
	          raw += nextLine + "\n";
	          src = src.substring(nextLine.length + 1);
	          endEarly = true;
	        }
	        if (!endEarly) {
	          const nextBulletRegex = this.rules.other.nextBulletRegex(indent);
	          const hrRegex = this.rules.other.hrRegex(indent);
	          const fencesBeginRegex = this.rules.other.fencesBeginRegex(indent);
	          const headingBeginRegex = this.rules.other.headingBeginRegex(indent);
	          const htmlBeginRegex = this.rules.other.htmlBeginRegex(indent);
	          while (src) {
	            const rawLine = src.split("\n", 1)[0];
	            let nextLineWithoutTabs;
	            nextLine = rawLine;
	            if (this.options.pedantic) {
	              nextLine = nextLine.replace(this.rules.other.listReplaceNesting, "  ");
	              nextLineWithoutTabs = nextLine;
	            } else {
	              nextLineWithoutTabs = nextLine.replace(this.rules.other.tabCharGlobal, "    ");
	            }
	            if (fencesBeginRegex.test(nextLine)) {
	              break;
	            }
	            if (headingBeginRegex.test(nextLine)) {
	              break;
	            }
	            if (htmlBeginRegex.test(nextLine)) {
	              break;
	            }
	            if (nextBulletRegex.test(nextLine)) {
	              break;
	            }
	            if (hrRegex.test(nextLine)) {
	              break;
	            }
	            if (nextLineWithoutTabs.search(this.rules.other.nonSpaceChar) >= indent || !nextLine.trim()) {
	              itemContents += "\n" + nextLineWithoutTabs.slice(indent);
	            } else {
	              if (blankLine) {
	                break;
	              }
	              if (line.replace(this.rules.other.tabCharGlobal, "    ").search(this.rules.other.nonSpaceChar) >= 4) {
	                break;
	              }
	              if (fencesBeginRegex.test(line)) {
	                break;
	              }
	              if (headingBeginRegex.test(line)) {
	                break;
	              }
	              if (hrRegex.test(line)) {
	                break;
	              }
	              itemContents += "\n" + nextLine;
	            }
	            if (!blankLine && !nextLine.trim()) {
	              blankLine = true;
	            }
	            raw += rawLine + "\n";
	            src = src.substring(rawLine.length + 1);
	            line = nextLineWithoutTabs.slice(indent);
	          }
	        }
	        if (!list2.loose) {
	          if (endsWithBlankLine) {
	            list2.loose = true;
	          } else if (this.rules.other.doubleBlankLine.test(raw)) {
	            endsWithBlankLine = true;
	          }
	        }
	        let istask = null;
	        let ischecked;
	        if (this.options.gfm) {
	          istask = this.rules.other.listIsTask.exec(itemContents);
	          if (istask) {
	            ischecked = istask[0] !== "[ ] ";
	            itemContents = itemContents.replace(this.rules.other.listReplaceTask, "");
	          }
	        }
	        list2.items.push({
	          type: "list_item",
	          raw,
	          task: !!istask,
	          checked: ischecked,
	          loose: false,
	          text: itemContents,
	          tokens: []
	        });
	        list2.raw += raw;
	      }
	      const lastItem = list2.items.at(-1);
	      if (lastItem) {
	        lastItem.raw = lastItem.raw.trimEnd();
	        lastItem.text = lastItem.text.trimEnd();
	      } else {
	        return;
	      }
	      list2.raw = list2.raw.trimEnd();
	      for (let i = 0; i < list2.items.length; i++) {
	        this.lexer.state.top = false;
	        list2.items[i].tokens = this.lexer.blockTokens(list2.items[i].text, []);
	        if (!list2.loose) {
	          const spacers = list2.items[i].tokens.filter((t) => t.type === "space");
	          const hasMultipleLineBreaks = spacers.length > 0 && spacers.some((t) => this.rules.other.anyLine.test(t.raw));
	          list2.loose = hasMultipleLineBreaks;
	        }
	      }
	      if (list2.loose) {
	        for (let i = 0; i < list2.items.length; i++) {
	          list2.items[i].loose = true;
	        }
	      }
	      return list2;
	    }
	  }
	  html(src) {
	    const cap = this.rules.block.html.exec(src);
	    if (cap) {
	      const token = {
	        type: "html",
	        block: true,
	        raw: cap[0],
	        pre: cap[1] === "pre" || cap[1] === "script" || cap[1] === "style",
	        text: cap[0]
	      };
	      return token;
	    }
	  }
	  def(src) {
	    const cap = this.rules.block.def.exec(src);
	    if (cap) {
	      const tag2 = cap[1].toLowerCase().replace(this.rules.other.multipleSpaceGlobal, " ");
	      const href = cap[2] ? cap[2].replace(this.rules.other.hrefBrackets, "$1").replace(this.rules.inline.anyPunctuation, "$1") : "";
	      const title = cap[3] ? cap[3].substring(1, cap[3].length - 1).replace(this.rules.inline.anyPunctuation, "$1") : cap[3];
	      return {
	        type: "def",
	        tag: tag2,
	        raw: cap[0],
	        href,
	        title
	      };
	    }
	  }
	  table(src) {
	    const cap = this.rules.block.table.exec(src);
	    if (!cap) {
	      return;
	    }
	    if (!this.rules.other.tableDelimiter.test(cap[2])) {
	      return;
	    }
	    const headers = splitCells(cap[1]);
	    const aligns = cap[2].replace(this.rules.other.tableAlignChars, "").split("|");
	    const rows = cap[3]?.trim() ? cap[3].replace(this.rules.other.tableRowBlankLine, "").split("\n") : [];
	    const item = {
	      type: "table",
	      raw: cap[0],
	      header: [],
	      align: [],
	      rows: []
	    };
	    if (headers.length !== aligns.length) {
	      return;
	    }
	    for (const align of aligns) {
	      if (this.rules.other.tableAlignRight.test(align)) {
	        item.align.push("right");
	      } else if (this.rules.other.tableAlignCenter.test(align)) {
	        item.align.push("center");
	      } else if (this.rules.other.tableAlignLeft.test(align)) {
	        item.align.push("left");
	      } else {
	        item.align.push(null);
	      }
	    }
	    for (let i = 0; i < headers.length; i++) {
	      item.header.push({
	        text: headers[i],
	        tokens: this.lexer.inline(headers[i]),
	        header: true,
	        align: item.align[i]
	      });
	    }
	    for (const row of rows) {
	      item.rows.push(splitCells(row, item.header.length).map((cell, i) => {
	        return {
	          text: cell,
	          tokens: this.lexer.inline(cell),
	          header: false,
	          align: item.align[i]
	        };
	      }));
	    }
	    return item;
	  }
	  lheading(src) {
	    const cap = this.rules.block.lheading.exec(src);
	    if (cap) {
	      return {
	        type: "heading",
	        raw: cap[0],
	        depth: cap[2].charAt(0) === "=" ? 1 : 2,
	        text: cap[1],
	        tokens: this.lexer.inline(cap[1])
	      };
	    }
	  }
	  paragraph(src) {
	    const cap = this.rules.block.paragraph.exec(src);
	    if (cap) {
	      const text = cap[1].charAt(cap[1].length - 1) === "\n" ? cap[1].slice(0, -1) : cap[1];
	      return {
	        type: "paragraph",
	        raw: cap[0],
	        text,
	        tokens: this.lexer.inline(text)
	      };
	    }
	  }
	  text(src) {
	    const cap = this.rules.block.text.exec(src);
	    if (cap) {
	      return {
	        type: "text",
	        raw: cap[0],
	        text: cap[0],
	        tokens: this.lexer.inline(cap[0])
	      };
	    }
	  }
	  escape(src) {
	    const cap = this.rules.inline.escape.exec(src);
	    if (cap) {
	      return {
	        type: "escape",
	        raw: cap[0],
	        text: cap[1]
	      };
	    }
	  }
	  tag(src) {
	    const cap = this.rules.inline.tag.exec(src);
	    if (cap) {
	      if (!this.lexer.state.inLink && this.rules.other.startATag.test(cap[0])) {
	        this.lexer.state.inLink = true;
	      } else if (this.lexer.state.inLink && this.rules.other.endATag.test(cap[0])) {
	        this.lexer.state.inLink = false;
	      }
	      if (!this.lexer.state.inRawBlock && this.rules.other.startPreScriptTag.test(cap[0])) {
	        this.lexer.state.inRawBlock = true;
	      } else if (this.lexer.state.inRawBlock && this.rules.other.endPreScriptTag.test(cap[0])) {
	        this.lexer.state.inRawBlock = false;
	      }
	      return {
	        type: "html",
	        raw: cap[0],
	        inLink: this.lexer.state.inLink,
	        inRawBlock: this.lexer.state.inRawBlock,
	        block: false,
	        text: cap[0]
	      };
	    }
	  }
	  link(src) {
	    const cap = this.rules.inline.link.exec(src);
	    if (cap) {
	      const trimmedUrl = cap[2].trim();
	      if (!this.options.pedantic && this.rules.other.startAngleBracket.test(trimmedUrl)) {
	        if (!this.rules.other.endAngleBracket.test(trimmedUrl)) {
	          return;
	        }
	        const rtrimSlash = rtrim(trimmedUrl.slice(0, -1), "\\");
	        if ((trimmedUrl.length - rtrimSlash.length) % 2 === 0) {
	          return;
	        }
	      } else {
	        const lastParenIndex = findClosingBracket(cap[2], "()");
	        if (lastParenIndex === -2) {
	          return;
	        }
	        if (lastParenIndex > -1) {
	          const start = cap[0].indexOf("!") === 0 ? 5 : 4;
	          const linkLen = start + cap[1].length + lastParenIndex;
	          cap[2] = cap[2].substring(0, lastParenIndex);
	          cap[0] = cap[0].substring(0, linkLen).trim();
	          cap[3] = "";
	        }
	      }
	      let href = cap[2];
	      let title = "";
	      if (this.options.pedantic) {
	        const link2 = this.rules.other.pedanticHrefTitle.exec(href);
	        if (link2) {
	          href = link2[1];
	          title = link2[3];
	        }
	      } else {
	        title = cap[3] ? cap[3].slice(1, -1) : "";
	      }
	      href = href.trim();
	      if (this.rules.other.startAngleBracket.test(href)) {
	        if (this.options.pedantic && !this.rules.other.endAngleBracket.test(trimmedUrl)) {
	          href = href.slice(1);
	        } else {
	          href = href.slice(1, -1);
	        }
	      }
	      return outputLink(cap, {
	        href: href ? href.replace(this.rules.inline.anyPunctuation, "$1") : href,
	        title: title ? title.replace(this.rules.inline.anyPunctuation, "$1") : title
	      }, cap[0], this.lexer, this.rules);
	    }
	  }
	  reflink(src, links) {
	    let cap;
	    if ((cap = this.rules.inline.reflink.exec(src)) || (cap = this.rules.inline.nolink.exec(src))) {
	      const linkString = (cap[2] || cap[1]).replace(this.rules.other.multipleSpaceGlobal, " ");
	      const link2 = links[linkString.toLowerCase()];
	      if (!link2) {
	        const text = cap[0].charAt(0);
	        return {
	          type: "text",
	          raw: text,
	          text
	        };
	      }
	      return outputLink(cap, link2, cap[0], this.lexer, this.rules);
	    }
	  }
	  emStrong(src, maskedSrc, prevChar = "") {
	    let match = this.rules.inline.emStrongLDelim.exec(src);
	    if (!match) return;
	    if (match[3] && prevChar.match(this.rules.other.unicodeAlphaNumeric)) return;
	    const nextChar = match[1] || match[2] || "";
	    if (!nextChar || !prevChar || this.rules.inline.punctuation.exec(prevChar)) {
	      const lLength = [...match[0]].length - 1;
	      let rDelim, rLength, delimTotal = lLength, midDelimTotal = 0;
	      const endReg = match[0][0] === "*" ? this.rules.inline.emStrongRDelimAst : this.rules.inline.emStrongRDelimUnd;
	      endReg.lastIndex = 0;
	      maskedSrc = maskedSrc.slice(-1 * src.length + lLength);
	      while ((match = endReg.exec(maskedSrc)) != null) {
	        rDelim = match[1] || match[2] || match[3] || match[4] || match[5] || match[6];
	        if (!rDelim) continue;
	        rLength = [...rDelim].length;
	        if (match[3] || match[4]) {
	          delimTotal += rLength;
	          continue;
	        } else if (match[5] || match[6]) {
	          if (lLength % 3 && !((lLength + rLength) % 3)) {
	            midDelimTotal += rLength;
	            continue;
	          }
	        }
	        delimTotal -= rLength;
	        if (delimTotal > 0) continue;
	        rLength = Math.min(rLength, rLength + delimTotal + midDelimTotal);
	        const lastCharLength = [...match[0]][0].length;
	        const raw = src.slice(0, lLength + match.index + lastCharLength + rLength);
	        if (Math.min(lLength, rLength) % 2) {
	          const text2 = raw.slice(1, -1);
	          return {
	            type: "em",
	            raw,
	            text: text2,
	            tokens: this.lexer.inlineTokens(text2)
	          };
	        }
	        const text = raw.slice(2, -2);
	        return {
	          type: "strong",
	          raw,
	          text,
	          tokens: this.lexer.inlineTokens(text)
	        };
	      }
	    }
	  }
	  codespan(src) {
	    const cap = this.rules.inline.code.exec(src);
	    if (cap) {
	      let text = cap[2].replace(this.rules.other.newLineCharGlobal, " ");
	      const hasNonSpaceChars = this.rules.other.nonSpaceChar.test(text);
	      const hasSpaceCharsOnBothEnds = this.rules.other.startingSpaceChar.test(text) && this.rules.other.endingSpaceChar.test(text);
	      if (hasNonSpaceChars && hasSpaceCharsOnBothEnds) {
	        text = text.substring(1, text.length - 1);
	      }
	      return {
	        type: "codespan",
	        raw: cap[0],
	        text
	      };
	    }
	  }
	  br(src) {
	    const cap = this.rules.inline.br.exec(src);
	    if (cap) {
	      return {
	        type: "br",
	        raw: cap[0]
	      };
	    }
	  }
	  del(src) {
	    const cap = this.rules.inline.del.exec(src);
	    if (cap) {
	      return {
	        type: "del",
	        raw: cap[0],
	        text: cap[2],
	        tokens: this.lexer.inlineTokens(cap[2])
	      };
	    }
	  }
	  autolink(src) {
	    const cap = this.rules.inline.autolink.exec(src);
	    if (cap) {
	      let text, href;
	      if (cap[2] === "@") {
	        text = cap[1];
	        href = "mailto:" + text;
	      } else {
	        text = cap[1];
	        href = text;
	      }
	      return {
	        type: "link",
	        raw: cap[0],
	        text,
	        href,
	        tokens: [
	          {
	            type: "text",
	            raw: text,
	            text
	          }
	        ]
	      };
	    }
	  }
	  url(src) {
	    let cap;
	    if (cap = this.rules.inline.url.exec(src)) {
	      let text, href;
	      if (cap[2] === "@") {
	        text = cap[0];
	        href = "mailto:" + text;
	      } else {
	        let prevCapZero;
	        do {
	          prevCapZero = cap[0];
	          cap[0] = this.rules.inline._backpedal.exec(cap[0])?.[0] ?? "";
	        } while (prevCapZero !== cap[0]);
	        text = cap[0];
	        if (cap[1] === "www.") {
	          href = "http://" + cap[0];
	        } else {
	          href = cap[0];
	        }
	      }
	      return {
	        type: "link",
	        raw: cap[0],
	        text,
	        href,
	        tokens: [
	          {
	            type: "text",
	            raw: text,
	            text
	          }
	        ]
	      };
	    }
	  }
	  inlineText(src) {
	    const cap = this.rules.inline.text.exec(src);
	    if (cap) {
	      const escaped = this.lexer.state.inRawBlock;
	      return {
	        type: "text",
	        raw: cap[0],
	        text: cap[0],
	        escaped
	      };
	    }
	  }
	};

	// src/Lexer.ts
	var _Lexer = class __Lexer {
	  tokens;
	  options;
	  state;
	  tokenizer;
	  inlineQueue;
	  constructor(options2) {
	    this.tokens = [];
	    this.tokens.links = /* @__PURE__ */ Object.create(null);
	    this.options = options2 || _defaults;
	    this.options.tokenizer = this.options.tokenizer || new _Tokenizer();
	    this.tokenizer = this.options.tokenizer;
	    this.tokenizer.options = this.options;
	    this.tokenizer.lexer = this;
	    this.inlineQueue = [];
	    this.state = {
	      inLink: false,
	      inRawBlock: false,
	      top: true
	    };
	    const rules = {
	      other,
	      block: block.normal,
	      inline: inline.normal
	    };
	    if (this.options.pedantic) {
	      rules.block = block.pedantic;
	      rules.inline = inline.pedantic;
	    } else if (this.options.gfm) {
	      rules.block = block.gfm;
	      if (this.options.breaks) {
	        rules.inline = inline.breaks;
	      } else {
	        rules.inline = inline.gfm;
	      }
	    }
	    this.tokenizer.rules = rules;
	  }
	  /**
	   * Expose Rules
	   */
	  static get rules() {
	    return {
	      block,
	      inline
	    };
	  }
	  /**
	   * Static Lex Method
	   */
	  static lex(src, options2) {
	    const lexer2 = new __Lexer(options2);
	    return lexer2.lex(src);
	  }
	  /**
	   * Static Lex Inline Method
	   */
	  static lexInline(src, options2) {
	    const lexer2 = new __Lexer(options2);
	    return lexer2.inlineTokens(src);
	  }
	  /**
	   * Preprocessing
	   */
	  lex(src) {
	    src = src.replace(other.carriageReturn, "\n");
	    this.blockTokens(src, this.tokens);
	    for (let i = 0; i < this.inlineQueue.length; i++) {
	      const next = this.inlineQueue[i];
	      this.inlineTokens(next.src, next.tokens);
	    }
	    this.inlineQueue = [];
	    return this.tokens;
	  }
	  blockTokens(src, tokens = [], lastParagraphClipped = false) {
	    if (this.options.pedantic) {
	      src = src.replace(other.tabCharGlobal, "    ").replace(other.spaceLine, "");
	    }
	    while (src) {
	      let token;
	      if (this.options.extensions?.block?.some((extTokenizer) => {
	        if (token = extTokenizer.call({ lexer: this }, src, tokens)) {
	          src = src.substring(token.raw.length);
	          tokens.push(token);
	          return true;
	        }
	        return false;
	      })) {
	        continue;
	      }
	      if (token = this.tokenizer.space(src)) {
	        src = src.substring(token.raw.length);
	        const lastToken = tokens.at(-1);
	        if (token.raw.length === 1 && lastToken !== void 0) {
	          lastToken.raw += "\n";
	        } else {
	          tokens.push(token);
	        }
	        continue;
	      }
	      if (token = this.tokenizer.code(src)) {
	        src = src.substring(token.raw.length);
	        const lastToken = tokens.at(-1);
	        if (lastToken?.type === "paragraph" || lastToken?.type === "text") {
	          lastToken.raw += "\n" + token.raw;
	          lastToken.text += "\n" + token.text;
	          this.inlineQueue.at(-1).src = lastToken.text;
	        } else {
	          tokens.push(token);
	        }
	        continue;
	      }
	      if (token = this.tokenizer.fences(src)) {
	        src = src.substring(token.raw.length);
	        tokens.push(token);
	        continue;
	      }
	      if (token = this.tokenizer.heading(src)) {
	        src = src.substring(token.raw.length);
	        tokens.push(token);
	        continue;
	      }
	      if (token = this.tokenizer.hr(src)) {
	        src = src.substring(token.raw.length);
	        tokens.push(token);
	        continue;
	      }
	      if (token = this.tokenizer.blockquote(src)) {
	        src = src.substring(token.raw.length);
	        tokens.push(token);
	        continue;
	      }
	      if (token = this.tokenizer.list(src)) {
	        src = src.substring(token.raw.length);
	        tokens.push(token);
	        continue;
	      }
	      if (token = this.tokenizer.html(src)) {
	        src = src.substring(token.raw.length);
	        tokens.push(token);
	        continue;
	      }
	      if (token = this.tokenizer.def(src)) {
	        src = src.substring(token.raw.length);
	        const lastToken = tokens.at(-1);
	        if (lastToken?.type === "paragraph" || lastToken?.type === "text") {
	          lastToken.raw += "\n" + token.raw;
	          lastToken.text += "\n" + token.raw;
	          this.inlineQueue.at(-1).src = lastToken.text;
	        } else if (!this.tokens.links[token.tag]) {
	          this.tokens.links[token.tag] = {
	            href: token.href,
	            title: token.title
	          };
	        }
	        continue;
	      }
	      if (token = this.tokenizer.table(src)) {
	        src = src.substring(token.raw.length);
	        tokens.push(token);
	        continue;
	      }
	      if (token = this.tokenizer.lheading(src)) {
	        src = src.substring(token.raw.length);
	        tokens.push(token);
	        continue;
	      }
	      let cutSrc = src;
	      if (this.options.extensions?.startBlock) {
	        let startIndex = Infinity;
	        const tempSrc = src.slice(1);
	        let tempStart;
	        this.options.extensions.startBlock.forEach((getStartIndex) => {
	          tempStart = getStartIndex.call({ lexer: this }, tempSrc);
	          if (typeof tempStart === "number" && tempStart >= 0) {
	            startIndex = Math.min(startIndex, tempStart);
	          }
	        });
	        if (startIndex < Infinity && startIndex >= 0) {
	          cutSrc = src.substring(0, startIndex + 1);
	        }
	      }
	      if (this.state.top && (token = this.tokenizer.paragraph(cutSrc))) {
	        const lastToken = tokens.at(-1);
	        if (lastParagraphClipped && lastToken?.type === "paragraph") {
	          lastToken.raw += "\n" + token.raw;
	          lastToken.text += "\n" + token.text;
	          this.inlineQueue.pop();
	          this.inlineQueue.at(-1).src = lastToken.text;
	        } else {
	          tokens.push(token);
	        }
	        lastParagraphClipped = cutSrc.length !== src.length;
	        src = src.substring(token.raw.length);
	        continue;
	      }
	      if (token = this.tokenizer.text(src)) {
	        src = src.substring(token.raw.length);
	        const lastToken = tokens.at(-1);
	        if (lastToken?.type === "text") {
	          lastToken.raw += "\n" + token.raw;
	          lastToken.text += "\n" + token.text;
	          this.inlineQueue.pop();
	          this.inlineQueue.at(-1).src = lastToken.text;
	        } else {
	          tokens.push(token);
	        }
	        continue;
	      }
	      if (src) {
	        const errMsg = "Infinite loop on byte: " + src.charCodeAt(0);
	        if (this.options.silent) {
	          console.error(errMsg);
	          break;
	        } else {
	          throw new Error(errMsg);
	        }
	      }
	    }
	    this.state.top = true;
	    return tokens;
	  }
	  inline(src, tokens = []) {
	    this.inlineQueue.push({ src, tokens });
	    return tokens;
	  }
	  /**
	   * Lexing/Compiling
	   */
	  inlineTokens(src, tokens = []) {
	    let maskedSrc = src;
	    let match = null;
	    if (this.tokens.links) {
	      const links = Object.keys(this.tokens.links);
	      if (links.length > 0) {
	        while ((match = this.tokenizer.rules.inline.reflinkSearch.exec(maskedSrc)) != null) {
	          if (links.includes(match[0].slice(match[0].lastIndexOf("[") + 1, -1))) {
	            maskedSrc = maskedSrc.slice(0, match.index) + "[" + "a".repeat(match[0].length - 2) + "]" + maskedSrc.slice(this.tokenizer.rules.inline.reflinkSearch.lastIndex);
	          }
	        }
	      }
	    }
	    while ((match = this.tokenizer.rules.inline.anyPunctuation.exec(maskedSrc)) != null) {
	      maskedSrc = maskedSrc.slice(0, match.index) + "++" + maskedSrc.slice(this.tokenizer.rules.inline.anyPunctuation.lastIndex);
	    }
	    while ((match = this.tokenizer.rules.inline.blockSkip.exec(maskedSrc)) != null) {
	      maskedSrc = maskedSrc.slice(0, match.index) + "[" + "a".repeat(match[0].length - 2) + "]" + maskedSrc.slice(this.tokenizer.rules.inline.blockSkip.lastIndex);
	    }
	    let keepPrevChar = false;
	    let prevChar = "";
	    while (src) {
	      if (!keepPrevChar) {
	        prevChar = "";
	      }
	      keepPrevChar = false;
	      let token;
	      if (this.options.extensions?.inline?.some((extTokenizer) => {
	        if (token = extTokenizer.call({ lexer: this }, src, tokens)) {
	          src = src.substring(token.raw.length);
	          tokens.push(token);
	          return true;
	        }
	        return false;
	      })) {
	        continue;
	      }
	      if (token = this.tokenizer.escape(src)) {
	        src = src.substring(token.raw.length);
	        tokens.push(token);
	        continue;
	      }
	      if (token = this.tokenizer.tag(src)) {
	        src = src.substring(token.raw.length);
	        tokens.push(token);
	        continue;
	      }
	      if (token = this.tokenizer.link(src)) {
	        src = src.substring(token.raw.length);
	        tokens.push(token);
	        continue;
	      }
	      if (token = this.tokenizer.reflink(src, this.tokens.links)) {
	        src = src.substring(token.raw.length);
	        const lastToken = tokens.at(-1);
	        if (token.type === "text" && lastToken?.type === "text") {
	          lastToken.raw += token.raw;
	          lastToken.text += token.text;
	        } else {
	          tokens.push(token);
	        }
	        continue;
	      }
	      if (token = this.tokenizer.emStrong(src, maskedSrc, prevChar)) {
	        src = src.substring(token.raw.length);
	        tokens.push(token);
	        continue;
	      }
	      if (token = this.tokenizer.codespan(src)) {
	        src = src.substring(token.raw.length);
	        tokens.push(token);
	        continue;
	      }
	      if (token = this.tokenizer.br(src)) {
	        src = src.substring(token.raw.length);
	        tokens.push(token);
	        continue;
	      }
	      if (token = this.tokenizer.del(src)) {
	        src = src.substring(token.raw.length);
	        tokens.push(token);
	        continue;
	      }
	      if (token = this.tokenizer.autolink(src)) {
	        src = src.substring(token.raw.length);
	        tokens.push(token);
	        continue;
	      }
	      if (!this.state.inLink && (token = this.tokenizer.url(src))) {
	        src = src.substring(token.raw.length);
	        tokens.push(token);
	        continue;
	      }
	      let cutSrc = src;
	      if (this.options.extensions?.startInline) {
	        let startIndex = Infinity;
	        const tempSrc = src.slice(1);
	        let tempStart;
	        this.options.extensions.startInline.forEach((getStartIndex) => {
	          tempStart = getStartIndex.call({ lexer: this }, tempSrc);
	          if (typeof tempStart === "number" && tempStart >= 0) {
	            startIndex = Math.min(startIndex, tempStart);
	          }
	        });
	        if (startIndex < Infinity && startIndex >= 0) {
	          cutSrc = src.substring(0, startIndex + 1);
	        }
	      }
	      if (token = this.tokenizer.inlineText(cutSrc)) {
	        src = src.substring(token.raw.length);
	        if (token.raw.slice(-1) !== "_") {
	          prevChar = token.raw.slice(-1);
	        }
	        keepPrevChar = true;
	        const lastToken = tokens.at(-1);
	        if (lastToken?.type === "text") {
	          lastToken.raw += token.raw;
	          lastToken.text += token.text;
	        } else {
	          tokens.push(token);
	        }
	        continue;
	      }
	      if (src) {
	        const errMsg = "Infinite loop on byte: " + src.charCodeAt(0);
	        if (this.options.silent) {
	          console.error(errMsg);
	          break;
	        } else {
	          throw new Error(errMsg);
	        }
	      }
	    }
	    return tokens;
	  }
	};

	// src/Renderer.ts
	var _Renderer = class {
	  options;
	  parser;
	  // set by the parser
	  constructor(options2) {
	    this.options = options2 || _defaults;
	  }
	  space(token) {
	    return "";
	  }
	  code({ text, lang, escaped }) {
	    const langString = (lang || "").match(other.notSpaceStart)?.[0];
	    const code = text.replace(other.endingNewline, "") + "\n";
	    if (!langString) {
	      return "<pre><code>" + (escaped ? code : escape2(code, true)) + "</code></pre>\n";
	    }
	    return '<pre><code class="language-' + escape2(langString) + '">' + (escaped ? code : escape2(code, true)) + "</code></pre>\n";
	  }
	  blockquote({ tokens }) {
	    const body = this.parser.parse(tokens);
	    return `<blockquote>
${body}</blockquote>
`;
	  }
	  html({ text }) {
	    return text;
	  }
	  heading({ tokens, depth }) {
	    return `<h${depth}>${this.parser.parseInline(tokens)}</h${depth}>
`;
	  }
	  hr(token) {
	    return "<hr>\n";
	  }
	  list(token) {
	    const ordered = token.ordered;
	    const start = token.start;
	    let body = "";
	    for (let j = 0; j < token.items.length; j++) {
	      const item = token.items[j];
	      body += this.listitem(item);
	    }
	    const type = ordered ? "ol" : "ul";
	    const startAttr = ordered && start !== 1 ? ' start="' + start + '"' : "";
	    return "<" + type + startAttr + ">\n" + body + "</" + type + ">\n";
	  }
	  listitem(item) {
	    let itemBody = "";
	    if (item.task) {
	      const checkbox = this.checkbox({ checked: !!item.checked });
	      if (item.loose) {
	        if (item.tokens[0]?.type === "paragraph") {
	          item.tokens[0].text = checkbox + " " + item.tokens[0].text;
	          if (item.tokens[0].tokens && item.tokens[0].tokens.length > 0 && item.tokens[0].tokens[0].type === "text") {
	            item.tokens[0].tokens[0].text = checkbox + " " + escape2(item.tokens[0].tokens[0].text);
	            item.tokens[0].tokens[0].escaped = true;
	          }
	        } else {
	          item.tokens.unshift({
	            type: "text",
	            raw: checkbox + " ",
	            text: checkbox + " ",
	            escaped: true
	          });
	        }
	      } else {
	        itemBody += checkbox + " ";
	      }
	    }
	    itemBody += this.parser.parse(item.tokens, !!item.loose);
	    return `<li>${itemBody}</li>
`;
	  }
	  checkbox({ checked }) {
	    return "<input " + (checked ? 'checked="" ' : "") + 'disabled="" type="checkbox">';
	  }
	  paragraph({ tokens }) {
	    return `<p>${this.parser.parseInline(tokens)}</p>
`;
	  }
	  table(token) {
	    let header = "";
	    let cell = "";
	    for (let j = 0; j < token.header.length; j++) {
	      cell += this.tablecell(token.header[j]);
	    }
	    header += this.tablerow({ text: cell });
	    let body = "";
	    for (let j = 0; j < token.rows.length; j++) {
	      const row = token.rows[j];
	      cell = "";
	      for (let k = 0; k < row.length; k++) {
	        cell += this.tablecell(row[k]);
	      }
	      body += this.tablerow({ text: cell });
	    }
	    if (body) body = `<tbody>${body}</tbody>`;
	    return "<table>\n<thead>\n" + header + "</thead>\n" + body + "</table>\n";
	  }
	  tablerow({ text }) {
	    return `<tr>
${text}</tr>
`;
	  }
	  tablecell(token) {
	    const content = this.parser.parseInline(token.tokens);
	    const type = token.header ? "th" : "td";
	    const tag2 = token.align ? `<${type} align="${token.align}">` : `<${type}>`;
	    return tag2 + content + `</${type}>
`;
	  }
	  /**
	   * span level renderer
	   */
	  strong({ tokens }) {
	    return `<strong>${this.parser.parseInline(tokens)}</strong>`;
	  }
	  em({ tokens }) {
	    return `<em>${this.parser.parseInline(tokens)}</em>`;
	  }
	  codespan({ text }) {
	    return `<code>${escape2(text, true)}</code>`;
	  }
	  br(token) {
	    return "<br>";
	  }
	  del({ tokens }) {
	    return `<del>${this.parser.parseInline(tokens)}</del>`;
	  }
	  link({ href, title, tokens }) {
	    const text = this.parser.parseInline(tokens);
	    const cleanHref = cleanUrl(href);
	    if (cleanHref === null) {
	      return text;
	    }
	    href = cleanHref;
	    let out = '<a href="' + href + '"';
	    if (title) {
	      out += ' title="' + escape2(title) + '"';
	    }
	    out += ">" + text + "</a>";
	    return out;
	  }
	  image({ href, title, text, tokens }) {
	    if (tokens) {
	      text = this.parser.parseInline(tokens, this.parser.textRenderer);
	    }
	    const cleanHref = cleanUrl(href);
	    if (cleanHref === null) {
	      return escape2(text);
	    }
	    href = cleanHref;
	    let out = `<img src="${href}" alt="${text}"`;
	    if (title) {
	      out += ` title="${escape2(title)}"`;
	    }
	    out += ">";
	    return out;
	  }
	  text(token) {
	    return "tokens" in token && token.tokens ? this.parser.parseInline(token.tokens) : "escaped" in token && token.escaped ? token.text : escape2(token.text);
	  }
	};

	// src/TextRenderer.ts
	var _TextRenderer = class {
	  // no need for block level renderers
	  strong({ text }) {
	    return text;
	  }
	  em({ text }) {
	    return text;
	  }
	  codespan({ text }) {
	    return text;
	  }
	  del({ text }) {
	    return text;
	  }
	  html({ text }) {
	    return text;
	  }
	  text({ text }) {
	    return text;
	  }
	  link({ text }) {
	    return "" + text;
	  }
	  image({ text }) {
	    return "" + text;
	  }
	  br() {
	    return "";
	  }
	};

	// src/Parser.ts
	var _Parser = class __Parser {
	  options;
	  renderer;
	  textRenderer;
	  constructor(options2) {
	    this.options = options2 || _defaults;
	    this.options.renderer = this.options.renderer || new _Renderer();
	    this.renderer = this.options.renderer;
	    this.renderer.options = this.options;
	    this.renderer.parser = this;
	    this.textRenderer = new _TextRenderer();
	  }
	  /**
	   * Static Parse Method
	   */
	  static parse(tokens, options2) {
	    const parser2 = new __Parser(options2);
	    return parser2.parse(tokens);
	  }
	  /**
	   * Static Parse Inline Method
	   */
	  static parseInline(tokens, options2) {
	    const parser2 = new __Parser(options2);
	    return parser2.parseInline(tokens);
	  }
	  /**
	   * Parse Loop
	   */
	  parse(tokens, top = true) {
	    let out = "";
	    for (let i = 0; i < tokens.length; i++) {
	      const anyToken = tokens[i];
	      if (this.options.extensions?.renderers?.[anyToken.type]) {
	        const genericToken = anyToken;
	        const ret = this.options.extensions.renderers[genericToken.type].call({ parser: this }, genericToken);
	        if (ret !== false || !["space", "hr", "heading", "code", "table", "blockquote", "list", "html", "paragraph", "text"].includes(genericToken.type)) {
	          out += ret || "";
	          continue;
	        }
	      }
	      const token = anyToken;
	      switch (token.type) {
	        case "space": {
	          out += this.renderer.space(token);
	          continue;
	        }
	        case "hr": {
	          out += this.renderer.hr(token);
	          continue;
	        }
	        case "heading": {
	          out += this.renderer.heading(token);
	          continue;
	        }
	        case "code": {
	          out += this.renderer.code(token);
	          continue;
	        }
	        case "table": {
	          out += this.renderer.table(token);
	          continue;
	        }
	        case "blockquote": {
	          out += this.renderer.blockquote(token);
	          continue;
	        }
	        case "list": {
	          out += this.renderer.list(token);
	          continue;
	        }
	        case "html": {
	          out += this.renderer.html(token);
	          continue;
	        }
	        case "paragraph": {
	          out += this.renderer.paragraph(token);
	          continue;
	        }
	        case "text": {
	          let textToken = token;
	          let body = this.renderer.text(textToken);
	          while (i + 1 < tokens.length && tokens[i + 1].type === "text") {
	            textToken = tokens[++i];
	            body += "\n" + this.renderer.text(textToken);
	          }
	          if (top) {
	            out += this.renderer.paragraph({
	              type: "paragraph",
	              raw: body,
	              text: body,
	              tokens: [{ type: "text", raw: body, text: body, escaped: true }]
	            });
	          } else {
	            out += body;
	          }
	          continue;
	        }
	        default: {
	          const errMsg = 'Token with "' + token.type + '" type was not found.';
	          if (this.options.silent) {
	            console.error(errMsg);
	            return "";
	          } else {
	            throw new Error(errMsg);
	          }
	        }
	      }
	    }
	    return out;
	  }
	  /**
	   * Parse Inline Tokens
	   */
	  parseInline(tokens, renderer = this.renderer) {
	    let out = "";
	    for (let i = 0; i < tokens.length; i++) {
	      const anyToken = tokens[i];
	      if (this.options.extensions?.renderers?.[anyToken.type]) {
	        const ret = this.options.extensions.renderers[anyToken.type].call({ parser: this }, anyToken);
	        if (ret !== false || !["escape", "html", "link", "image", "strong", "em", "codespan", "br", "del", "text"].includes(anyToken.type)) {
	          out += ret || "";
	          continue;
	        }
	      }
	      const token = anyToken;
	      switch (token.type) {
	        case "escape": {
	          out += renderer.text(token);
	          break;
	        }
	        case "html": {
	          out += renderer.html(token);
	          break;
	        }
	        case "link": {
	          out += renderer.link(token);
	          break;
	        }
	        case "image": {
	          out += renderer.image(token);
	          break;
	        }
	        case "strong": {
	          out += renderer.strong(token);
	          break;
	        }
	        case "em": {
	          out += renderer.em(token);
	          break;
	        }
	        case "codespan": {
	          out += renderer.codespan(token);
	          break;
	        }
	        case "br": {
	          out += renderer.br(token);
	          break;
	        }
	        case "del": {
	          out += renderer.del(token);
	          break;
	        }
	        case "text": {
	          out += renderer.text(token);
	          break;
	        }
	        default: {
	          const errMsg = 'Token with "' + token.type + '" type was not found.';
	          if (this.options.silent) {
	            console.error(errMsg);
	            return "";
	          } else {
	            throw new Error(errMsg);
	          }
	        }
	      }
	    }
	    return out;
	  }
	};

	// src/Hooks.ts
	var _Hooks = class {
	  options;
	  block;
	  constructor(options2) {
	    this.options = options2 || _defaults;
	  }
	  static passThroughHooks = /* @__PURE__ */ new Set([
	    "preprocess",
	    "postprocess",
	    "processAllTokens"
	  ]);
	  /**
	   * Process markdown before marked
	   */
	  preprocess(markdown) {
	    return markdown;
	  }
	  /**
	   * Process HTML after marked is finished
	   */
	  postprocess(html2) {
	    return html2;
	  }
	  /**
	   * Process all tokens before walk tokens
	   */
	  processAllTokens(tokens) {
	    return tokens;
	  }
	  /**
	   * Provide function to tokenize markdown
	   */
	  provideLexer() {
	    return this.block ? _Lexer.lex : _Lexer.lexInline;
	  }
	  /**
	   * Provide function to parse tokens
	   */
	  provideParser() {
	    return this.block ? _Parser.parse : _Parser.parseInline;
	  }
	};

	// src/Instance.ts
	var Marked = class {
	  defaults = _getDefaults();
	  options = this.setOptions;
	  parse = this.parseMarkdown(true);
	  parseInline = this.parseMarkdown(false);
	  Parser = _Parser;
	  Renderer = _Renderer;
	  TextRenderer = _TextRenderer;
	  Lexer = _Lexer;
	  Tokenizer = _Tokenizer;
	  Hooks = _Hooks;
	  constructor(...args) {
	    this.use(...args);
	  }
	  /**
	   * Run callback for every token
	   */
	  walkTokens(tokens, callback) {
	    let values = [];
	    for (const token of tokens) {
	      values = values.concat(callback.call(this, token));
	      switch (token.type) {
	        case "table": {
	          const tableToken = token;
	          for (const cell of tableToken.header) {
	            values = values.concat(this.walkTokens(cell.tokens, callback));
	          }
	          for (const row of tableToken.rows) {
	            for (const cell of row) {
	              values = values.concat(this.walkTokens(cell.tokens, callback));
	            }
	          }
	          break;
	        }
	        case "list": {
	          const listToken = token;
	          values = values.concat(this.walkTokens(listToken.items, callback));
	          break;
	        }
	        default: {
	          const genericToken = token;
	          if (this.defaults.extensions?.childTokens?.[genericToken.type]) {
	            this.defaults.extensions.childTokens[genericToken.type].forEach((childTokens) => {
	              const tokens2 = genericToken[childTokens].flat(Infinity);
	              values = values.concat(this.walkTokens(tokens2, callback));
	            });
	          } else if (genericToken.tokens) {
	            values = values.concat(this.walkTokens(genericToken.tokens, callback));
	          }
	        }
	      }
	    }
	    return values;
	  }
	  use(...args) {
	    const extensions = this.defaults.extensions || { renderers: {}, childTokens: {} };
	    args.forEach((pack) => {
	      const opts = { ...pack };
	      opts.async = this.defaults.async || opts.async || false;
	      if (pack.extensions) {
	        pack.extensions.forEach((ext) => {
	          if (!ext.name) {
	            throw new Error("extension name required");
	          }
	          if ("renderer" in ext) {
	            const prevRenderer = extensions.renderers[ext.name];
	            if (prevRenderer) {
	              extensions.renderers[ext.name] = function(...args2) {
	                let ret = ext.renderer.apply(this, args2);
	                if (ret === false) {
	                  ret = prevRenderer.apply(this, args2);
	                }
	                return ret;
	              };
	            } else {
	              extensions.renderers[ext.name] = ext.renderer;
	            }
	          }
	          if ("tokenizer" in ext) {
	            if (!ext.level || ext.level !== "block" && ext.level !== "inline") {
	              throw new Error("extension level must be 'block' or 'inline'");
	            }
	            const extLevel = extensions[ext.level];
	            if (extLevel) {
	              extLevel.unshift(ext.tokenizer);
	            } else {
	              extensions[ext.level] = [ext.tokenizer];
	            }
	            if (ext.start) {
	              if (ext.level === "block") {
	                if (extensions.startBlock) {
	                  extensions.startBlock.push(ext.start);
	                } else {
	                  extensions.startBlock = [ext.start];
	                }
	              } else if (ext.level === "inline") {
	                if (extensions.startInline) {
	                  extensions.startInline.push(ext.start);
	                } else {
	                  extensions.startInline = [ext.start];
	                }
	              }
	            }
	          }
	          if ("childTokens" in ext && ext.childTokens) {
	            extensions.childTokens[ext.name] = ext.childTokens;
	          }
	        });
	        opts.extensions = extensions;
	      }
	      if (pack.renderer) {
	        const renderer = this.defaults.renderer || new _Renderer(this.defaults);
	        for (const prop in pack.renderer) {
	          if (!(prop in renderer)) {
	            throw new Error(`renderer '${prop}' does not exist`);
	          }
	          if (["options", "parser"].includes(prop)) {
	            continue;
	          }
	          const rendererProp = prop;
	          const rendererFunc = pack.renderer[rendererProp];
	          const prevRenderer = renderer[rendererProp];
	          renderer[rendererProp] = (...args2) => {
	            let ret = rendererFunc.apply(renderer, args2);
	            if (ret === false) {
	              ret = prevRenderer.apply(renderer, args2);
	            }
	            return ret || "";
	          };
	        }
	        opts.renderer = renderer;
	      }
	      if (pack.tokenizer) {
	        const tokenizer = this.defaults.tokenizer || new _Tokenizer(this.defaults);
	        for (const prop in pack.tokenizer) {
	          if (!(prop in tokenizer)) {
	            throw new Error(`tokenizer '${prop}' does not exist`);
	          }
	          if (["options", "rules", "lexer"].includes(prop)) {
	            continue;
	          }
	          const tokenizerProp = prop;
	          const tokenizerFunc = pack.tokenizer[tokenizerProp];
	          const prevTokenizer = tokenizer[tokenizerProp];
	          tokenizer[tokenizerProp] = (...args2) => {
	            let ret = tokenizerFunc.apply(tokenizer, args2);
	            if (ret === false) {
	              ret = prevTokenizer.apply(tokenizer, args2);
	            }
	            return ret;
	          };
	        }
	        opts.tokenizer = tokenizer;
	      }
	      if (pack.hooks) {
	        const hooks = this.defaults.hooks || new _Hooks();
	        for (const prop in pack.hooks) {
	          if (!(prop in hooks)) {
	            throw new Error(`hook '${prop}' does not exist`);
	          }
	          if (["options", "block"].includes(prop)) {
	            continue;
	          }
	          const hooksProp = prop;
	          const hooksFunc = pack.hooks[hooksProp];
	          const prevHook = hooks[hooksProp];
	          if (_Hooks.passThroughHooks.has(prop)) {
	            hooks[hooksProp] = (arg) => {
	              if (this.defaults.async) {
	                return Promise.resolve(hooksFunc.call(hooks, arg)).then((ret2) => {
	                  return prevHook.call(hooks, ret2);
	                });
	              }
	              const ret = hooksFunc.call(hooks, arg);
	              return prevHook.call(hooks, ret);
	            };
	          } else {
	            hooks[hooksProp] = (...args2) => {
	              let ret = hooksFunc.apply(hooks, args2);
	              if (ret === false) {
	                ret = prevHook.apply(hooks, args2);
	              }
	              return ret;
	            };
	          }
	        }
	        opts.hooks = hooks;
	      }
	      if (pack.walkTokens) {
	        const walkTokens2 = this.defaults.walkTokens;
	        const packWalktokens = pack.walkTokens;
	        opts.walkTokens = function(token) {
	          let values = [];
	          values.push(packWalktokens.call(this, token));
	          if (walkTokens2) {
	            values = values.concat(walkTokens2.call(this, token));
	          }
	          return values;
	        };
	      }
	      this.defaults = { ...this.defaults, ...opts };
	    });
	    return this;
	  }
	  setOptions(opt) {
	    this.defaults = { ...this.defaults, ...opt };
	    return this;
	  }
	  lexer(src, options2) {
	    return _Lexer.lex(src, options2 ?? this.defaults);
	  }
	  parser(tokens, options2) {
	    return _Parser.parse(tokens, options2 ?? this.defaults);
	  }
	  parseMarkdown(blockType) {
	    const parse2 = (src, options2) => {
	      const origOpt = { ...options2 };
	      const opt = { ...this.defaults, ...origOpt };
	      const throwError = this.onError(!!opt.silent, !!opt.async);
	      if (this.defaults.async === true && origOpt.async === false) {
	        return throwError(new Error("marked(): The async option was set to true by an extension. Remove async: false from the parse options object to return a Promise."));
	      }
	      if (typeof src === "undefined" || src === null) {
	        return throwError(new Error("marked(): input parameter is undefined or null"));
	      }
	      if (typeof src !== "string") {
	        return throwError(new Error("marked(): input parameter is of type " + Object.prototype.toString.call(src) + ", string expected"));
	      }
	      if (opt.hooks) {
	        opt.hooks.options = opt;
	        opt.hooks.block = blockType;
	      }
	      const lexer2 = opt.hooks ? opt.hooks.provideLexer() : blockType ? _Lexer.lex : _Lexer.lexInline;
	      const parser2 = opt.hooks ? opt.hooks.provideParser() : blockType ? _Parser.parse : _Parser.parseInline;
	      if (opt.async) {
	        return Promise.resolve(opt.hooks ? opt.hooks.preprocess(src) : src).then((src2) => lexer2(src2, opt)).then((tokens) => opt.hooks ? opt.hooks.processAllTokens(tokens) : tokens).then((tokens) => opt.walkTokens ? Promise.all(this.walkTokens(tokens, opt.walkTokens)).then(() => tokens) : tokens).then((tokens) => parser2(tokens, opt)).then((html2) => opt.hooks ? opt.hooks.postprocess(html2) : html2).catch(throwError);
	      }
	      try {
	        if (opt.hooks) {
	          src = opt.hooks.preprocess(src);
	        }
	        let tokens = lexer2(src, opt);
	        if (opt.hooks) {
	          tokens = opt.hooks.processAllTokens(tokens);
	        }
	        if (opt.walkTokens) {
	          this.walkTokens(tokens, opt.walkTokens);
	        }
	        let html2 = parser2(tokens, opt);
	        if (opt.hooks) {
	          html2 = opt.hooks.postprocess(html2);
	        }
	        return html2;
	      } catch (e) {
	        return throwError(e);
	      }
	    };
	    return parse2;
	  }
	  onError(silent, async) {
	    return (e) => {
	      e.message += "\nPlease report this to https://github.com/markedjs/marked.";
	      if (silent) {
	        const msg = "<p>An error occurred:</p><pre>" + escape2(e.message + "", true) + "</pre>";
	        if (async) {
	          return Promise.resolve(msg);
	        }
	        return msg;
	      }
	      if (async) {
	        return Promise.reject(e);
	      }
	      throw e;
	    };
	  }
	};

	// src/marked.ts
	var markedInstance = new Marked();
	function marked(src, opt) {
	  return markedInstance.parse(src, opt);
	}
	marked.options = marked.setOptions = function(options2) {
	  markedInstance.setOptions(options2);
	  marked.defaults = markedInstance.defaults;
	  changeDefaults(marked.defaults);
	  return marked;
	};
	marked.getDefaults = _getDefaults;
	marked.defaults = _defaults;
	marked.use = function(...args) {
	  markedInstance.use(...args);
	  marked.defaults = markedInstance.defaults;
	  changeDefaults(marked.defaults);
	  return marked;
	};
	marked.walkTokens = function(tokens, callback) {
	  return markedInstance.walkTokens(tokens, callback);
	};
	marked.parseInline = markedInstance.parseInline;
	marked.Parser = _Parser;
	marked.parser = _Parser.parse;
	marked.Renderer = _Renderer;
	marked.TextRenderer = _TextRenderer;
	marked.Lexer = _Lexer;
	marked.lexer = _Lexer.lex;
	marked.Tokenizer = _Tokenizer;
	marked.Hooks = _Hooks;
	marked.parse = marked;
	marked.options;
	marked.setOptions;
	marked.use;
	marked.walkTokens;
	marked.parseInline;
	_Parser.parse;
	_Lexer.lex;

	/* src/pages/MarkdownPage.svelte generated by Svelte v4.2.18 */

	const { Error: Error_1, console: console_1 } = globals;
	const file$8 = "src/pages/MarkdownPage.svelte";

	// (58:0) {:else}
	function create_else_block$2(ctx) {
		let article;

		const block = {
			c: function create() {
				article = element("article");
				attr_dev(article, "class", "portfolio-content");
				toggle_class(article, "home-page", /*pageSlug*/ ctx[0] === 'home');
				add_location(article, file$8, 58, 4, 1870);
			},
			m: function mount(target, anchor) {
				insert_dev(target, article, anchor);
				article.innerHTML = /*html*/ ctx[1];
			},
			p: function update(ctx, dirty) {
				if (dirty & /*html*/ 2) article.innerHTML = /*html*/ ctx[1];
				if (dirty & /*pageSlug*/ 1) {
					toggle_class(article, "home-page", /*pageSlug*/ ctx[0] === 'home');
				}
			},
			d: function destroy(detaching) {
				if (detaching) {
					detach_dev(article);
				}
			}
		};

		dispatch_dev("SvelteRegisterBlock", {
			block,
			id: create_else_block$2.name,
			type: "else",
			source: "(58:0) {:else}",
			ctx
		});

		return block;
	}

	// (56:29) 
	function create_if_block_1$2(ctx) {
		let p;

		const block = {
			c: function create() {
				p = element("p");
				p.textContent = "Lorem ipsum dolor sit amet.";
				attr_dev(p, "class", "page-error");
				add_location(p, file$8, 56, 4, 1804);
			},
			m: function mount(target, anchor) {
				insert_dev(target, p, anchor);
			},
			p: noop,
			d: function destroy(detaching) {
				if (detaching) {
					detach_dev(p);
				}
			}
		};

		dispatch_dev("SvelteRegisterBlock", {
			block,
			id: create_if_block_1$2.name,
			type: "if",
			source: "(56:29) ",
			ctx
		});

		return block;
	}

	// (54:0) {#if status === 'loading'}
	function create_if_block$4(ctx) {
		let div;

		const block = {
			c: function create() {
				div = element("div");
				attr_dev(div, "class", "page-loading");
				attr_dev(div, "aria-label", "Loading page");
				add_location(div, file$8, 54, 4, 1711);
			},
			m: function mount(target, anchor) {
				insert_dev(target, div, anchor);
			},
			p: noop,
			d: function destroy(detaching) {
				if (detaching) {
					detach_dev(div);
				}
			}
		};

		dispatch_dev("SvelteRegisterBlock", {
			block,
			id: create_if_block$4.name,
			type: "if",
			source: "(54:0) {#if status === 'loading'}",
			ctx
		});

		return block;
	}

	function create_fragment$a(ctx) {
		let if_block_anchor;

		function select_block_type(ctx, dirty) {
			if (/*status*/ ctx[2] === 'loading') return create_if_block$4;
			if (/*status*/ ctx[2] === 'error') return create_if_block_1$2;
			return create_else_block$2;
		}

		let current_block_type = select_block_type(ctx);
		let if_block = current_block_type(ctx);

		const block = {
			c: function create() {
				if_block.c();
				if_block_anchor = empty();
			},
			l: function claim(nodes) {
				throw new Error_1("options.hydrate only works if the component was compiled with the `hydratable: true` option");
			},
			m: function mount(target, anchor) {
				if_block.m(target, anchor);
				insert_dev(target, if_block_anchor, anchor);
			},
			p: function update(ctx, [dirty]) {
				if (current_block_type === (current_block_type = select_block_type(ctx)) && if_block) {
					if_block.p(ctx, dirty);
				} else {
					if_block.d(1);
					if_block = current_block_type(ctx);

					if (if_block) {
						if_block.c();
						if_block.m(if_block_anchor.parentNode, if_block_anchor);
					}
				}
			},
			i: noop,
			o: noop,
			d: function destroy(detaching) {
				if (detaching) {
					detach_dev(if_block_anchor);
				}

				if_block.d(detaching);
			}
		};

		dispatch_dev("SvelteRegisterBlock", {
			block,
			id: create_fragment$a.name,
			type: "component",
			source: "",
			ctx
		});

		return block;
	}

	function escapeHtml(value) {
		return String(value).replace(/[&<>"']/g, character => ({
			'&': '&amp;',
			'<': '&lt;',
			'>': '&gt;',
			'"': '&quot;',
			"'": '&#39;'
		})[character]);
	}

	function instance$a($$self, $$props, $$invalidate) {
		let pageSlug;
		let { $$slots: slots = {}, $$scope } = $$props;
		validate_slots('MarkdownPage', slots, []);
		let { params = {} } = $$props;
		let { slug = '' } = $$props;
		let html = '';
		let status = 'loading';
		let requestId = 0;

		async function loadPage(pageSlug) {
			const currentRequest = ++requestId;
			$$invalidate(2, status = 'loading');

			try {
				const response = await fetch(`/pages/${encodeURIComponent(pageSlug)}.md`);

				if (!response.ok) {
					throw new Error(`Could not load page "${pageSlug}" (${response.status})`);
				}

				const renderer = new _Renderer();

				renderer.image = ({ href, title, text }) => {
					const caption = title || text || 'Lorem ipsum';
					return `<span class="gallery-item" tabindex="0"><img src="${escapeHtml(href || '')}" alt="${escapeHtml(text || 'Lorem ipsum')}" loading="lazy"><span class="gallery-caption">${escapeHtml(caption)}</span></span>`;
				};

				const pageHtml = await marked.parse(await response.text(), { renderer });

				if (currentRequest === requestId) {
					$$invalidate(1, html = pageHtml);
					$$invalidate(2, status = 'ready');
				}
			} catch(error) {
				console.error(error);

				if (currentRequest === requestId) {
					$$invalidate(2, status = 'error');
				}
			}
		}

		const writable_props = ['params', 'slug'];

		Object.keys($$props).forEach(key => {
			if (!~writable_props.indexOf(key) && key.slice(0, 2) !== '$$' && key !== 'slot') console_1.warn(`<MarkdownPage> was created with unknown prop '${key}'`);
		});

		$$self.$$set = $$props => {
			if ('params' in $$props) $$invalidate(3, params = $$props.params);
			if ('slug' in $$props) $$invalidate(4, slug = $$props.slug);
		};

		$$self.$capture_state = () => ({
			marked,
			Renderer: _Renderer,
			params,
			slug,
			html,
			status,
			requestId,
			escapeHtml,
			loadPage,
			pageSlug
		});

		$$self.$inject_state = $$props => {
			if ('params' in $$props) $$invalidate(3, params = $$props.params);
			if ('slug' in $$props) $$invalidate(4, slug = $$props.slug);
			if ('html' in $$props) $$invalidate(1, html = $$props.html);
			if ('status' in $$props) $$invalidate(2, status = $$props.status);
			if ('requestId' in $$props) requestId = $$props.requestId;
			if ('pageSlug' in $$props) $$invalidate(0, pageSlug = $$props.pageSlug);
		};

		if ($$props && "$$inject" in $$props) {
			$$self.$inject_state($$props.$$inject);
		}

		$$self.$$.update = () => {
			if ($$self.$$.dirty & /*slug, params*/ 24) {
				$$invalidate(0, pageSlug = slug || params.slug || 'home');
			}

			if ($$self.$$.dirty & /*pageSlug*/ 1) {
				loadPage(pageSlug);
			}
		};

		return [pageSlug, html, status, params, slug];
	}

	class MarkdownPage extends SvelteComponentDev {
		constructor(options) {
			super(options);
			init(this, options, instance$a, create_fragment$a, safe_not_equal, { params: 3, slug: 4 });

			dispatch_dev("SvelteRegisterComponent", {
				component: this,
				tagName: "MarkdownPage",
				options,
				id: create_fragment$a.name
			});
		}

		get params() {
			throw new Error_1("<MarkdownPage>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
		}

		set params(value) {
			throw new Error_1("<MarkdownPage>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
		}

		get slug() {
			throw new Error_1("<MarkdownPage>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
		}

		set slug(value) {
			throw new Error_1("<MarkdownPage>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
		}
	}

	/* src/pages/Home.svelte generated by Svelte v4.2.18 */

	function create_fragment$9(ctx) {
		let markdownpage;
		let current;
		markdownpage = new MarkdownPage({ props: { slug: "home" }, $$inline: true });

		const block = {
			c: function create() {
				create_component(markdownpage.$$.fragment);
			},
			l: function claim(nodes) {
				throw new Error("options.hydrate only works if the component was compiled with the `hydratable: true` option");
			},
			m: function mount(target, anchor) {
				mount_component(markdownpage, target, anchor);
				current = true;
			},
			p: noop,
			i: function intro(local) {
				if (current) return;
				transition_in(markdownpage.$$.fragment, local);
				current = true;
			},
			o: function outro(local) {
				transition_out(markdownpage.$$.fragment, local);
				current = false;
			},
			d: function destroy(detaching) {
				destroy_component(markdownpage, detaching);
			}
		};

		dispatch_dev("SvelteRegisterBlock", {
			block,
			id: create_fragment$9.name,
			type: "component",
			source: "",
			ctx
		});

		return block;
	}

	function instance$9($$self, $$props, $$invalidate) {
		let { $$slots: slots = {}, $$scope } = $$props;
		validate_slots('Home', slots, []);
		const writable_props = [];

		Object.keys($$props).forEach(key => {
			if (!~writable_props.indexOf(key) && key.slice(0, 2) !== '$$' && key !== 'slot') console.warn(`<Home> was created with unknown prop '${key}'`);
		});

		$$self.$capture_state = () => ({ MarkdownPage });
		return [];
	}

	class Home extends SvelteComponentDev {
		constructor(options) {
			super(options);
			init(this, options, instance$9, create_fragment$9, safe_not_equal, {});

			dispatch_dev("SvelteRegisterComponent", {
				component: this,
				tagName: "Home",
				options,
				id: create_fragment$9.name
			});
		}
	}

	/* src/components/Gallery.svelte generated by Svelte v4.2.18 */
	const file$7 = "src/components/Gallery.svelte";

	function get_each_context$2(ctx, list, i) {
		const child_ctx = ctx.slice();
		child_ctx[8] = list[i];
		child_ctx[10] = i;
		return child_ctx;
	}

	// (61:8) {#if descriptions && descriptions[currentIndex]}
	function create_if_block$3(ctx) {
		let div;
		let t_value = /*descriptions*/ ctx[1][/*currentIndex*/ ctx[2]] + "";
		let t;

		const block = {
			c: function create() {
				div = element("div");
				t = text(t_value);
				attr_dev(div, "class", "absolute bottom-0 w-full bg-dark bg-opacity-75 text-bright text-center p-3 text-sm");
				add_location(div, file$7, 61, 12, 2229);
			},
			m: function mount(target, anchor) {
				insert_dev(target, div, anchor);
				append_dev(div, t);
			},
			p: function update(ctx, dirty) {
				if (dirty & /*descriptions, currentIndex*/ 6 && t_value !== (t_value = /*descriptions*/ ctx[1][/*currentIndex*/ ctx[2]] + "")) set_data_dev(t, t_value);
			},
			d: function destroy(detaching) {
				if (detaching) {
					detach_dev(div);
				}
			}
		};

		dispatch_dev("SvelteRegisterBlock", {
			block,
			id: create_if_block$3.name,
			type: "if",
			source: "(61:8) {#if descriptions && descriptions[currentIndex]}",
			ctx
		});

		return block;
	}

	// (70:8) {#each images as image, index}
	function create_each_block$2(ctx) {
		let img;
		let img_src_value;
		let mounted;
		let dispose;

		function click_handler() {
			return /*click_handler*/ ctx[6](/*index*/ ctx[10]);
		}

		const block = {
			c: function create() {
				img = element("img");
				if (!src_url_equal(img.src, img_src_value = /*image*/ ctx[8])) attr_dev(img, "src", img_src_value);
				attr_dev(img, "alt", "Thumbnail");
				attr_dev(img, "class", "w-24 h-24 object-cover cursor-pointer rounded-lg hover:opacity-100 transition-opacity duration-300");
				toggle_class(img, "opacity-50", /*index*/ ctx[10] !== /*currentIndex*/ ctx[2]);
				add_location(img, file$7, 70, 12, 2548);
			},
			m: function mount(target, anchor) {
				insert_dev(target, img, anchor);

				if (!mounted) {
					dispose = listen_dev(img, "click", click_handler, false, false, false, false);
					mounted = true;
				}
			},
			p: function update(new_ctx, dirty) {
				ctx = new_ctx;

				if (dirty & /*images*/ 1 && !src_url_equal(img.src, img_src_value = /*image*/ ctx[8])) {
					attr_dev(img, "src", img_src_value);
				}

				if (dirty & /*currentIndex*/ 4) {
					toggle_class(img, "opacity-50", /*index*/ ctx[10] !== /*currentIndex*/ ctx[2]);
				}
			},
			d: function destroy(detaching) {
				if (detaching) {
					detach_dev(img);
				}

				mounted = false;
				dispose();
			}
		};

		dispatch_dev("SvelteRegisterBlock", {
			block,
			id: create_each_block$2.name,
			type: "each",
			source: "(70:8) {#each images as image, index}",
			ctx
		});

		return block;
	}

	function create_fragment$8(ctx) {
		let div2;
		let div0;
		let button0;
		let svg0;
		let path0;
		let t0;
		let img;
		let img_src_value;
		let t1;
		let button1;
		let svg1;
		let path1;
		let t2;
		let t3;
		let div1;
		let mounted;
		let dispose;
		let if_block = /*descriptions*/ ctx[1] && /*descriptions*/ ctx[1][/*currentIndex*/ ctx[2]] && create_if_block$3(ctx);
		let each_value = ensure_array_like_dev(/*images*/ ctx[0]);
		let each_blocks = [];

		for (let i = 0; i < each_value.length; i += 1) {
			each_blocks[i] = create_each_block$2(get_each_context$2(ctx, each_value, i));
		}

		const block = {
			c: function create() {
				div2 = element("div");
				div0 = element("div");
				button0 = element("button");
				svg0 = svg_element("svg");
				path0 = svg_element("path");
				t0 = space();
				img = element("img");
				t1 = space();
				button1 = element("button");
				svg1 = svg_element("svg");
				path1 = svg_element("path");
				t2 = space();
				if (if_block) if_block.c();
				t3 = space();
				div1 = element("div");

				for (let i = 0; i < each_blocks.length; i += 1) {
					each_blocks[i].c();
				}

				attr_dev(path0, "d", "m15 18-6-6 6-6");
				add_location(path0, file$7, 48, 208, 1486);
				attr_dev(svg0, "xmlns", "http://www.w3.org/2000/svg");
				attr_dev(svg0, "width", "24");
				attr_dev(svg0, "height", "24");
				attr_dev(svg0, "fill", "none");
				attr_dev(svg0, "stroke", "currentColor");
				attr_dev(svg0, "stroke-width", "2");
				attr_dev(svg0, "stroke-linecap", "round");
				attr_dev(svg0, "stroke-linejoin", "round");
				attr_dev(svg0, "class", "lucide lucide-chevron-left");
				add_location(svg0, file$7, 48, 12, 1290);
				attr_dev(button0, "class", "absolute left-2 top-1/2 transform -translate-y-1/2 text-bright z-10 rounded-full p-1 hover:bg-dark hover:bg-opacity-10");
				add_location(button0, file$7, 47, 8, 1124);
				if (!src_url_equal(img.src, img_src_value = /*images*/ ctx[0][/*currentIndex*/ ctx[2]])) attr_dev(img, "src", img_src_value);
				attr_dev(img, "alt", "featured");
				attr_dev(img, "loading", "lazy");
				attr_dev(img, "class", "h-full object-contain");
				add_location(img, file$7, 52, 8, 1574);
				attr_dev(path1, "d", "m9 18 6-6-6-6");
				add_location(path1, file$7, 56, 209, 2072);
				attr_dev(svg1, "xmlns", "http://www.w3.org/2000/svg");
				attr_dev(svg1, "width", "24");
				attr_dev(svg1, "height", "24");
				attr_dev(svg1, "fill", "none");
				attr_dev(svg1, "stroke", "currentColor");
				attr_dev(svg1, "stroke-width", "2");
				attr_dev(svg1, "stroke-linecap", "round");
				attr_dev(svg1, "stroke-linejoin", "round");
				attr_dev(svg1, "class", "lucide lucide-chevron-right");
				add_location(svg1, file$7, 56, 12, 1875);
				attr_dev(button1, "class", "absolute right-2 top-1/2 transform -translate-y-1/2 text-bright z-10 rounded-full p-1 hover:bg-dark hover:bg-opacity-10");
				add_location(button1, file$7, 55, 8, 1708);
				attr_dev(div0, "class", "relative w-auto h-96 overflow-hidden rounded-lg");
				add_location(div0, file$7, 45, 4, 1024);
				attr_dev(div1, "class", "flex mt-4 space-x-4 overflow-x-auto");
				add_location(div1, file$7, 68, 4, 2447);
				attr_dev(div2, "class", "flex flex-col items-center");
				add_location(div2, file$7, 43, 0, 933);
			},
			l: function claim(nodes) {
				throw new Error("options.hydrate only works if the component was compiled with the `hydratable: true` option");
			},
			m: function mount(target, anchor) {
				insert_dev(target, div2, anchor);
				append_dev(div2, div0);
				append_dev(div0, button0);
				append_dev(button0, svg0);
				append_dev(svg0, path0);
				append_dev(div0, t0);
				append_dev(div0, img);
				append_dev(div0, t1);
				append_dev(div0, button1);
				append_dev(button1, svg1);
				append_dev(svg1, path1);
				append_dev(div0, t2);
				if (if_block) if_block.m(div0, null);
				append_dev(div2, t3);
				append_dev(div2, div1);

				for (let i = 0; i < each_blocks.length; i += 1) {
					if (each_blocks[i]) {
						each_blocks[i].m(div1, null);
					}
				}

				if (!mounted) {
					dispose = [
						listen_dev(button0, "click", /*goPrev*/ ctx[4], false, false, false, false),
						listen_dev(button1, "click", /*goNext*/ ctx[3], false, false, false, false)
					];

					mounted = true;
				}
			},
			p: function update(ctx, [dirty]) {
				if (dirty & /*images, currentIndex*/ 5 && !src_url_equal(img.src, img_src_value = /*images*/ ctx[0][/*currentIndex*/ ctx[2]])) {
					attr_dev(img, "src", img_src_value);
				}

				if (/*descriptions*/ ctx[1] && /*descriptions*/ ctx[1][/*currentIndex*/ ctx[2]]) {
					if (if_block) {
						if_block.p(ctx, dirty);
					} else {
						if_block = create_if_block$3(ctx);
						if_block.c();
						if_block.m(div0, null);
					}
				} else if (if_block) {
					if_block.d(1);
					if_block = null;
				}

				if (dirty & /*images, currentIndex, setCurrentImage*/ 37) {
					each_value = ensure_array_like_dev(/*images*/ ctx[0]);
					let i;

					for (i = 0; i < each_value.length; i += 1) {
						const child_ctx = get_each_context$2(ctx, each_value, i);

						if (each_blocks[i]) {
							each_blocks[i].p(child_ctx, dirty);
						} else {
							each_blocks[i] = create_each_block$2(child_ctx);
							each_blocks[i].c();
							each_blocks[i].m(div1, null);
						}
					}

					for (; i < each_blocks.length; i += 1) {
						each_blocks[i].d(1);
					}

					each_blocks.length = each_value.length;
				}
			},
			i: noop,
			o: noop,
			d: function destroy(detaching) {
				if (detaching) {
					detach_dev(div2);
				}

				if (if_block) if_block.d();
				destroy_each(each_blocks, detaching);
				mounted = false;
				run_all(dispose);
			}
		};

		dispatch_dev("SvelteRegisterBlock", {
			block,
			id: create_fragment$8.name,
			type: "component",
			source: "",
			ctx
		});

		return block;
	}

	function instance$8($$self, $$props, $$invalidate) {
		let { $$slots: slots = {}, $$scope } = $$props;
		validate_slots('Gallery', slots, []);
		let { images = [] } = $$props;
		let { descriptions = [] } = $$props;
		let currentIndex = 0;

		function goNext() {
			$$invalidate(2, currentIndex = (currentIndex + 1) % images.length);
		}

		function goPrev() {
			$$invalidate(2, currentIndex = (currentIndex - 1 + images.length) % images.length);
		}

		function setCurrentImage(index) {
			$$invalidate(2, currentIndex = index);
		}

		const handleKeyDown = event => {
			if (event.key === 'ArrowLeft') {
				goPrev();
			}

			if (event.key === 'ArrowRight') {
				goNext();
			}
		};

		onMount(() => {
			window.addEventListener('keydown', handleKeyDown);

			return () => {
				window.removeEventListener('keydown', handleKeyDown);
			};
		});

		onDestroy(() => {
			window.removeEventListener('keydown', handleKeyDown);
		});

		const writable_props = ['images', 'descriptions'];

		Object.keys($$props).forEach(key => {
			if (!~writable_props.indexOf(key) && key.slice(0, 2) !== '$$' && key !== 'slot') console.warn(`<Gallery> was created with unknown prop '${key}'`);
		});

		const click_handler = index => setCurrentImage(index);

		$$self.$$set = $$props => {
			if ('images' in $$props) $$invalidate(0, images = $$props.images);
			if ('descriptions' in $$props) $$invalidate(1, descriptions = $$props.descriptions);
		};

		$$self.$capture_state = () => ({
			onMount,
			onDestroy,
			images,
			descriptions,
			currentIndex,
			goNext,
			goPrev,
			setCurrentImage,
			handleKeyDown
		});

		$$self.$inject_state = $$props => {
			if ('images' in $$props) $$invalidate(0, images = $$props.images);
			if ('descriptions' in $$props) $$invalidate(1, descriptions = $$props.descriptions);
			if ('currentIndex' in $$props) $$invalidate(2, currentIndex = $$props.currentIndex);
		};

		if ($$props && "$$inject" in $$props) {
			$$self.$inject_state($$props.$$inject);
		}

		return [
			images,
			descriptions,
			currentIndex,
			goNext,
			goPrev,
			setCurrentImage,
			click_handler
		];
	}

	class Gallery extends SvelteComponentDev {
		constructor(options) {
			super(options);
			init(this, options, instance$8, create_fragment$8, safe_not_equal, { images: 0, descriptions: 1 });

			dispatch_dev("SvelteRegisterComponent", {
				component: this,
				tagName: "Gallery",
				options,
				id: create_fragment$8.name
			});
		}

		get images() {
			throw new Error("<Gallery>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
		}

		set images(value) {
			throw new Error("<Gallery>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
		}

		get descriptions() {
			throw new Error("<Gallery>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
		}

		set descriptions(value) {
			throw new Error("<Gallery>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
		}
	}

	/* src/pages/CV.svelte generated by Svelte v4.2.18 */
	const file$6 = "src/pages/CV.svelte";

	function get_each_context$1(ctx, list, i) {
		const child_ctx = ctx.slice();
		child_ctx[4] = list[i];
		child_ctx[6] = i;
		return child_ctx;
	}

	function get_each_context_1(ctx, list, i) {
		const child_ctx = ctx.slice();
		child_ctx[7] = list[i];
		child_ctx[6] = i;
		return child_ctx;
	}

	function get_each_context_2(ctx, list, i) {
		const child_ctx = ctx.slice();
		child_ctx[9] = list[i];
		child_ctx[6] = i;
		return child_ctx;
	}

	function get_each_context_3(ctx, list, i) {
		const child_ctx = ctx.slice();
		child_ctx[11] = list[i];
		return child_ctx;
	}

	function get_each_context_4(ctx, list, i) {
		const child_ctx = ctx.slice();
		child_ctx[14] = list[i];
		return child_ctx;
	}

	function get_each_context_5(ctx, list, i) {
		const child_ctx = ctx.slice();
		child_ctx[17] = list[i];
		return child_ctx;
	}

	// (34:4) {#if cv}
	function create_if_block$2(ctx) {
		let div4;
		let t0;
		let div3;
		let div0;
		let strong0;
		let t2;
		let span0;
		let t3;
		let div1;
		let strong1;
		let t5;
		let span1;
		let t6;
		let div2;
		let strong2;
		let t8;
		let span2;
		let t9;
		let div5;
		let gallery;
		let current;
		let each_value_3 = ensure_array_like_dev(/*keys*/ ctx[1]);
		let each_blocks_3 = [];

		for (let i = 0; i < each_value_3.length; i += 1) {
			each_blocks_3[i] = create_each_block_3(get_each_context_3(ctx, each_value_3, i));
		}

		let each_value_2 = ensure_array_like_dev(/*cv*/ ctx[0]["languages"]);
		let each_blocks_2 = [];

		for (let i = 0; i < each_value_2.length; i += 1) {
			each_blocks_2[i] = create_each_block_2(get_each_context_2(ctx, each_value_2, i));
		}

		let each_value_1 = ensure_array_like_dev(/*cv*/ ctx[0]["itSkills"]);
		let each_blocks_1 = [];

		for (let i = 0; i < each_value_1.length; i += 1) {
			each_blocks_1[i] = create_each_block_1(get_each_context_1(ctx, each_value_1, i));
		}

		let each_value = ensure_array_like_dev(/*cv*/ ctx[0]["personalInterests"]);
		let each_blocks = [];

		for (let i = 0; i < each_value.length; i += 1) {
			each_blocks[i] = create_each_block$1(get_each_context$1(ctx, each_value, i));
		}

		gallery = new Gallery({
				props: {
					images: /*cvImages*/ ctx[2],
					descriptions: /*cvDescriptions*/ ctx[3]
				},
				$$inline: true
			});

		const block = {
			c: function create() {
				div4 = element("div");

				for (let i = 0; i < each_blocks_3.length; i += 1) {
					each_blocks_3[i].c();
				}

				t0 = space();
				div3 = element("div");
				div0 = element("div");
				strong0 = element("strong");
				strong0.textContent = "Languages:";
				t2 = space();
				span0 = element("span");

				for (let i = 0; i < each_blocks_2.length; i += 1) {
					each_blocks_2[i].c();
				}

				t3 = space();
				div1 = element("div");
				strong1 = element("strong");
				strong1.textContent = "IT Skills (Personal Projects / Working Experience):";
				t5 = space();
				span1 = element("span");

				for (let i = 0; i < each_blocks_1.length; i += 1) {
					each_blocks_1[i].c();
				}

				t6 = space();
				div2 = element("div");
				strong2 = element("strong");
				strong2.textContent = "Personal Interests:";
				t8 = space();
				span2 = element("span");

				for (let i = 0; i < each_blocks.length; i += 1) {
					each_blocks[i].c();
				}

				t9 = space();
				div5 = element("div");
				create_component(gallery.$$.fragment);
				add_location(strong0, file$6, 62, 34, 2856);
				add_location(span0, file$6, 63, 20, 2904);
				attr_dev(div0, "class", "mb-2");
				add_location(div0, file$6, 62, 16, 2838);
				add_location(strong1, file$6, 69, 34, 3180);
				add_location(span1, file$6, 70, 20, 3269);
				attr_dev(div1, "class", "mb-2");
				add_location(div1, file$6, 69, 16, 3162);
				add_location(strong2, file$6, 76, 21, 3518);
				add_location(span2, file$6, 77, 20, 3575);
				add_location(div2, file$6, 76, 16, 3513);
				attr_dev(div3, "class", "bg-bright rounded-lg shadow p-4");
				add_location(div3, file$6, 61, 12, 2776);
				attr_dev(div4, "class", "w-full md:w-2/3 flex flex-col gap-8 mb-8");
				add_location(div4, file$6, 34, 8, 1186);
				attr_dev(div5, "class", "w-full md:w-2/3 bg-bright rounded-lg shadow p-4");
				add_location(div5, file$6, 86, 8, 3876);
			},
			m: function mount(target, anchor) {
				insert_dev(target, div4, anchor);

				for (let i = 0; i < each_blocks_3.length; i += 1) {
					if (each_blocks_3[i]) {
						each_blocks_3[i].m(div4, null);
					}
				}

				append_dev(div4, t0);
				append_dev(div4, div3);
				append_dev(div3, div0);
				append_dev(div0, strong0);
				append_dev(div0, t2);
				append_dev(div0, span0);

				for (let i = 0; i < each_blocks_2.length; i += 1) {
					if (each_blocks_2[i]) {
						each_blocks_2[i].m(span0, null);
					}
				}

				append_dev(div3, t3);
				append_dev(div3, div1);
				append_dev(div1, strong1);
				append_dev(div1, t5);
				append_dev(div1, span1);

				for (let i = 0; i < each_blocks_1.length; i += 1) {
					if (each_blocks_1[i]) {
						each_blocks_1[i].m(span1, null);
					}
				}

				append_dev(div3, t6);
				append_dev(div3, div2);
				append_dev(div2, strong2);
				append_dev(div2, t8);
				append_dev(div2, span2);

				for (let i = 0; i < each_blocks.length; i += 1) {
					if (each_blocks[i]) {
						each_blocks[i].m(span2, null);
					}
				}

				insert_dev(target, t9, anchor);
				insert_dev(target, div5, anchor);
				mount_component(gallery, div5, null);
				current = true;
			},
			p: function update(ctx, dirty) {
				if (dirty & /*cv, keys*/ 3) {
					each_value_3 = ensure_array_like_dev(/*keys*/ ctx[1]);
					let i;

					for (i = 0; i < each_value_3.length; i += 1) {
						const child_ctx = get_each_context_3(ctx, each_value_3, i);

						if (each_blocks_3[i]) {
							each_blocks_3[i].p(child_ctx, dirty);
						} else {
							each_blocks_3[i] = create_each_block_3(child_ctx);
							each_blocks_3[i].c();
							each_blocks_3[i].m(div4, t0);
						}
					}

					for (; i < each_blocks_3.length; i += 1) {
						each_blocks_3[i].d(1);
					}

					each_blocks_3.length = each_value_3.length;
				}

				if (dirty & /*cv*/ 1) {
					each_value_2 = ensure_array_like_dev(/*cv*/ ctx[0]["languages"]);
					let i;

					for (i = 0; i < each_value_2.length; i += 1) {
						const child_ctx = get_each_context_2(ctx, each_value_2, i);

						if (each_blocks_2[i]) {
							each_blocks_2[i].p(child_ctx, dirty);
						} else {
							each_blocks_2[i] = create_each_block_2(child_ctx);
							each_blocks_2[i].c();
							each_blocks_2[i].m(span0, null);
						}
					}

					for (; i < each_blocks_2.length; i += 1) {
						each_blocks_2[i].d(1);
					}

					each_blocks_2.length = each_value_2.length;
				}

				if (dirty & /*cv*/ 1) {
					each_value_1 = ensure_array_like_dev(/*cv*/ ctx[0]["itSkills"]);
					let i;

					for (i = 0; i < each_value_1.length; i += 1) {
						const child_ctx = get_each_context_1(ctx, each_value_1, i);

						if (each_blocks_1[i]) {
							each_blocks_1[i].p(child_ctx, dirty);
						} else {
							each_blocks_1[i] = create_each_block_1(child_ctx);
							each_blocks_1[i].c();
							each_blocks_1[i].m(span1, null);
						}
					}

					for (; i < each_blocks_1.length; i += 1) {
						each_blocks_1[i].d(1);
					}

					each_blocks_1.length = each_value_1.length;
				}

				if (dirty & /*cv*/ 1) {
					each_value = ensure_array_like_dev(/*cv*/ ctx[0]["personalInterests"]);
					let i;

					for (i = 0; i < each_value.length; i += 1) {
						const child_ctx = get_each_context$1(ctx, each_value, i);

						if (each_blocks[i]) {
							each_blocks[i].p(child_ctx, dirty);
						} else {
							each_blocks[i] = create_each_block$1(child_ctx);
							each_blocks[i].c();
							each_blocks[i].m(span2, null);
						}
					}

					for (; i < each_blocks.length; i += 1) {
						each_blocks[i].d(1);
					}

					each_blocks.length = each_value.length;
				}
			},
			i: function intro(local) {
				if (current) return;
				transition_in(gallery.$$.fragment, local);
				current = true;
			},
			o: function outro(local) {
				transition_out(gallery.$$.fragment, local);
				current = false;
			},
			d: function destroy(detaching) {
				if (detaching) {
					detach_dev(div4);
					detach_dev(t9);
					detach_dev(div5);
				}

				destroy_each(each_blocks_3, detaching);
				destroy_each(each_blocks_2, detaching);
				destroy_each(each_blocks_1, detaching);
				destroy_each(each_blocks, detaching);
				destroy_component(gallery);
			}
		};

		dispatch_dev("SvelteRegisterBlock", {
			block,
			id: create_if_block$2.name,
			type: "if",
			source: "(34:4) {#if cv}",
			ctx
		});

		return block;
	}

	// (45:36) {#if item.location}
	function create_if_block_2(ctx) {
		let span;
		let t_value = /*item*/ ctx[14].location + "";
		let t;

		const block = {
			c: function create() {
				span = element("span");
				t = text(t_value);
				attr_dev(span, "class", "text-right text-base md:text-lg text-gray-700 md:min-w-[120px]");
				add_location(span, file$6, 45, 40, 2036);
			},
			m: function mount(target, anchor) {
				insert_dev(target, span, anchor);
				append_dev(span, t);
			},
			p: function update(ctx, dirty) {
				if (dirty & /*cv*/ 1 && t_value !== (t_value = /*item*/ ctx[14].location + "")) set_data_dev(t, t_value);
			},
			d: function destroy(detaching) {
				if (detaching) {
					detach_dev(span);
				}
			}
		};

		dispatch_dev("SvelteRegisterBlock", {
			block,
			id: create_if_block_2.name,
			type: "if",
			source: "(45:36) {#if item.location}",
			ctx
		});

		return block;
	}

	// (49:32) {#if item.details}
	function create_if_block_1$1(ctx) {
		let ul;
		let each_value_5 = ensure_array_like_dev(/*item*/ ctx[14].details);
		let each_blocks = [];

		for (let i = 0; i < each_value_5.length; i += 1) {
			each_blocks[i] = create_each_block_5(get_each_context_5(ctx, each_value_5, i));
		}

		const block = {
			c: function create() {
				ul = element("ul");

				for (let i = 0; i < each_blocks.length; i += 1) {
					each_blocks[i].c();
				}

				attr_dev(ul, "class", "list-disc list-inside mt-1 ml-4 text-left");
				add_location(ul, file$6, 49, 36, 2304);
			},
			m: function mount(target, anchor) {
				insert_dev(target, ul, anchor);

				for (let i = 0; i < each_blocks.length; i += 1) {
					if (each_blocks[i]) {
						each_blocks[i].m(ul, null);
					}
				}
			},
			p: function update(ctx, dirty) {
				if (dirty & /*cv, keys*/ 3) {
					each_value_5 = ensure_array_like_dev(/*item*/ ctx[14].details);
					let i;

					for (i = 0; i < each_value_5.length; i += 1) {
						const child_ctx = get_each_context_5(ctx, each_value_5, i);

						if (each_blocks[i]) {
							each_blocks[i].p(child_ctx, dirty);
						} else {
							each_blocks[i] = create_each_block_5(child_ctx);
							each_blocks[i].c();
							each_blocks[i].m(ul, null);
						}
					}

					for (; i < each_blocks.length; i += 1) {
						each_blocks[i].d(1);
					}

					each_blocks.length = each_value_5.length;
				}
			},
			d: function destroy(detaching) {
				if (detaching) {
					detach_dev(ul);
				}

				destroy_each(each_blocks, detaching);
			}
		};

		dispatch_dev("SvelteRegisterBlock", {
			block,
			id: create_if_block_1$1.name,
			type: "if",
			source: "(49:32) {#if item.details}",
			ctx
		});

		return block;
	}

	// (51:40) {#each item.details as detail}
	function create_each_block_5(ctx) {
		let li;
		let raw_value = /*detail*/ ctx[17] + "";

		const block = {
			c: function create() {
				li = element("li");
				add_location(li, file$6, 51, 44, 2474);
			},
			m: function mount(target, anchor) {
				insert_dev(target, li, anchor);
				li.innerHTML = raw_value;
			},
			p: function update(ctx, dirty) {
				if (dirty & /*cv*/ 1 && raw_value !== (raw_value = /*detail*/ ctx[17] + "")) li.innerHTML = raw_value;		},
			d: function destroy(detaching) {
				if (detaching) {
					detach_dev(li);
				}
			}
		};

		dispatch_dev("SvelteRegisterBlock", {
			block,
			id: create_each_block_5.name,
			type: "each",
			source: "(51:40) {#each item.details as detail}",
			ctx
		});

		return block;
	}

	// (40:24) {#each cv[key] as item}
	function create_each_block_4(ctx) {
		let div1;
		let div0;
		let span0;
		let t0_value = /*item*/ ctx[14].period + "";
		let t0;
		let t1;
		let span1;
		let t2_value = /*item*/ ctx[14].title + "";
		let t2;
		let t3;
		let t4;
		let if_block0 = /*item*/ ctx[14].location && create_if_block_2(ctx);
		let if_block1 = /*item*/ ctx[14].details && create_if_block_1$1(ctx);

		const block = {
			c: function create() {
				div1 = element("div");
				div0 = element("div");
				span0 = element("span");
				t0 = text(t0_value);
				t1 = space();
				span1 = element("span");
				t2 = text(t2_value);
				t3 = space();
				if (if_block0) if_block0.c();
				t4 = space();
				if (if_block1) if_block1.c();
				attr_dev(span0, "class", "text-accent1 font-semibold text-md md:text-xl min-w-[90px]");
				add_location(span0, file$6, 42, 36, 1735);
				attr_dev(span1, "class", "font-semibold text-lg md:text-2xl flex-1");
				add_location(span1, file$6, 43, 36, 1865);
				attr_dev(div0, "class", "flex flex-col md:flex-row md:items-center md:gap-4");
				add_location(div0, file$6, 41, 32, 1634);
				attr_dev(div1, "class", "bg-bright rounded-lg shadow p-4 flex flex-col gap-2");
				add_location(div1, file$6, 40, 28, 1536);
			},
			m: function mount(target, anchor) {
				insert_dev(target, div1, anchor);
				append_dev(div1, div0);
				append_dev(div0, span0);
				append_dev(span0, t0);
				append_dev(div0, t1);
				append_dev(div0, span1);
				append_dev(span1, t2);
				append_dev(div0, t3);
				if (if_block0) if_block0.m(div0, null);
				append_dev(div1, t4);
				if (if_block1) if_block1.m(div1, null);
			},
			p: function update(ctx, dirty) {
				if (dirty & /*cv*/ 1 && t0_value !== (t0_value = /*item*/ ctx[14].period + "")) set_data_dev(t0, t0_value);
				if (dirty & /*cv*/ 1 && t2_value !== (t2_value = /*item*/ ctx[14].title + "")) set_data_dev(t2, t2_value);

				if (/*item*/ ctx[14].location) {
					if (if_block0) {
						if_block0.p(ctx, dirty);
					} else {
						if_block0 = create_if_block_2(ctx);
						if_block0.c();
						if_block0.m(div0, null);
					}
				} else if (if_block0) {
					if_block0.d(1);
					if_block0 = null;
				}

				if (/*item*/ ctx[14].details) {
					if (if_block1) {
						if_block1.p(ctx, dirty);
					} else {
						if_block1 = create_if_block_1$1(ctx);
						if_block1.c();
						if_block1.m(div1, null);
					}
				} else if (if_block1) {
					if_block1.d(1);
					if_block1 = null;
				}
			},
			d: function destroy(detaching) {
				if (detaching) {
					detach_dev(div1);
				}

				if (if_block0) if_block0.d();
				if (if_block1) if_block1.d();
			}
		};

		dispatch_dev("SvelteRegisterBlock", {
			block,
			id: create_each_block_4.name,
			type: "each",
			source: "(40:24) {#each cv[key] as item}",
			ctx
		});

		return block;
	}

	// (36:12) {#each keys as key}
	function create_each_block_3(ctx) {
		let div2;
		let div0;
		let t1;
		let div1;
		let each_value_4 = ensure_array_like_dev(/*cv*/ ctx[0][/*key*/ ctx[11]]);
		let each_blocks = [];

		for (let i = 0; i < each_value_4.length; i += 1) {
			each_blocks[i] = create_each_block_4(get_each_context_4(ctx, each_value_4, i));
		}

		const block = {
			c: function create() {
				div2 = element("div");
				div0 = element("div");
				div0.textContent = `${/*key*/ ctx[11]}`;
				t1 = space();
				div1 = element("div");

				for (let i = 0; i < each_blocks.length; i += 1) {
					each_blocks[i].c();
				}

				attr_dev(div0, "class", "font-new-amsterdam text-[40px] md:text-[60px] mb-2 text-left ml-2");
				add_location(div0, file$6, 37, 20, 1315);
				attr_dev(div1, "class", "flex flex-col gap-6");
				add_location(div1, file$6, 38, 20, 1426);
				add_location(div2, file$6, 36, 16, 1289);
			},
			m: function mount(target, anchor) {
				insert_dev(target, div2, anchor);
				append_dev(div2, div0);
				append_dev(div2, t1);
				append_dev(div2, div1);

				for (let i = 0; i < each_blocks.length; i += 1) {
					if (each_blocks[i]) {
						each_blocks[i].m(div1, null);
					}
				}
			},
			p: function update(ctx, dirty) {
				if (dirty & /*cv, keys*/ 3) {
					each_value_4 = ensure_array_like_dev(/*cv*/ ctx[0][/*key*/ ctx[11]]);
					let i;

					for (i = 0; i < each_value_4.length; i += 1) {
						const child_ctx = get_each_context_4(ctx, each_value_4, i);

						if (each_blocks[i]) {
							each_blocks[i].p(child_ctx, dirty);
						} else {
							each_blocks[i] = create_each_block_4(child_ctx);
							each_blocks[i].c();
							each_blocks[i].m(div1, null);
						}
					}

					for (; i < each_blocks.length; i += 1) {
						each_blocks[i].d(1);
					}

					each_blocks.length = each_value_4.length;
				}
			},
			d: function destroy(detaching) {
				if (detaching) {
					detach_dev(div2);
				}

				destroy_each(each_blocks, detaching);
			}
		};

		dispatch_dev("SvelteRegisterBlock", {
			block,
			id: create_each_block_3.name,
			type: "each",
			source: "(36:12) {#each keys as key}",
			ctx
		});

		return block;
	}

	// (65:24) {#each cv["languages"] as language, i}
	function create_each_block_2(ctx) {
		let html_tag;
		let raw_value = /*language*/ ctx[9] + "";

		let t_value = (/*i*/ ctx[6] < /*cv*/ ctx[0]["languages"].length - 1
		? ', '
		: '') + "";

		let t;

		const block = {
			c: function create() {
				html_tag = new HtmlTag(false);
				t = text(t_value);
				html_tag.a = t;
			},
			m: function mount(target, anchor) {
				html_tag.m(raw_value, target, anchor);
				insert_dev(target, t, anchor);
			},
			p: function update(ctx, dirty) {
				if (dirty & /*cv*/ 1 && raw_value !== (raw_value = /*language*/ ctx[9] + "")) html_tag.p(raw_value);

				if (dirty & /*cv*/ 1 && t_value !== (t_value = (/*i*/ ctx[6] < /*cv*/ ctx[0]["languages"].length - 1
				? ', '
				: '') + "")) set_data_dev(t, t_value);
			},
			d: function destroy(detaching) {
				if (detaching) {
					html_tag.d();
					detach_dev(t);
				}
			}
		};

		dispatch_dev("SvelteRegisterBlock", {
			block,
			id: create_each_block_2.name,
			type: "each",
			source: "(65:24) {#each cv[\\\"languages\\\"] as language, i}",
			ctx
		});

		return block;
	}

	// (72:24) {#each cv["itSkills"] as skill, i}
	function create_each_block_1(ctx) {
		let t0_value = /*skill*/ ctx[7] + "";
		let t0;

		let t1_value = (/*i*/ ctx[6] < /*cv*/ ctx[0]["itSkills"].length - 1
		? ', '
		: '') + "";

		let t1;

		const block = {
			c: function create() {
				t0 = text(t0_value);
				t1 = text(t1_value);
			},
			m: function mount(target, anchor) {
				insert_dev(target, t0, anchor);
				insert_dev(target, t1, anchor);
			},
			p: function update(ctx, dirty) {
				if (dirty & /*cv*/ 1 && t0_value !== (t0_value = /*skill*/ ctx[7] + "")) set_data_dev(t0, t0_value);

				if (dirty & /*cv*/ 1 && t1_value !== (t1_value = (/*i*/ ctx[6] < /*cv*/ ctx[0]["itSkills"].length - 1
				? ', '
				: '') + "")) set_data_dev(t1, t1_value);
			},
			d: function destroy(detaching) {
				if (detaching) {
					detach_dev(t0);
					detach_dev(t1);
				}
			}
		};

		dispatch_dev("SvelteRegisterBlock", {
			block,
			id: create_each_block_1.name,
			type: "each",
			source: "(72:24) {#each cv[\\\"itSkills\\\"] as skill, i}",
			ctx
		});

		return block;
	}

	// (79:24) {#each cv["personalInterests"] as interest, i}
	function create_each_block$1(ctx) {
		let html_tag;
		let raw_value = /*interest*/ ctx[4] + "";

		let t_value = (/*i*/ ctx[6] < /*cv*/ ctx[0]["personalInterests"].length - 1
		? ', '
		: '') + "";

		let t;

		const block = {
			c: function create() {
				html_tag = new HtmlTag(false);
				t = text(t_value);
				html_tag.a = t;
			},
			m: function mount(target, anchor) {
				html_tag.m(raw_value, target, anchor);
				insert_dev(target, t, anchor);
			},
			p: function update(ctx, dirty) {
				if (dirty & /*cv*/ 1 && raw_value !== (raw_value = /*interest*/ ctx[4] + "")) html_tag.p(raw_value);

				if (dirty & /*cv*/ 1 && t_value !== (t_value = (/*i*/ ctx[6] < /*cv*/ ctx[0]["personalInterests"].length - 1
				? ', '
				: '') + "")) set_data_dev(t, t_value);
			},
			d: function destroy(detaching) {
				if (detaching) {
					html_tag.d();
					detach_dev(t);
				}
			}
		};

		dispatch_dev("SvelteRegisterBlock", {
			block,
			id: create_each_block$1.name,
			type: "each",
			source: "(79:24) {#each cv[\\\"personalInterests\\\"] as interest, i}",
			ctx
		});

		return block;
	}

	function create_fragment$7(ctx) {
		let div1;
		let div0;
		let h1;
		let t1;
		let a;
		let t2;
		let a_href_value;
		let t3;
		let current;
		let if_block = /*cv*/ ctx[0] && create_if_block$2(ctx);

		const block = {
			c: function create() {
				div1 = element("div");
				div0 = element("div");
				h1 = element("h1");
				h1.textContent = "Lena Kahle";
				t1 = space();
				a = element("a");
				t2 = text("LINKEDIN →");
				t3 = space();
				if (if_block) if_block.c();
				attr_dev(h1, "class", "heading");
				add_location(h1, file$6, 27, 8, 962);
				attr_dev(a, "class", "font-new-amsterdam tracking-widest hover:underline text-[40px]");
				attr_dev(a, "target", "_blank");
				attr_dev(a, "href", a_href_value = /*cv*/ ctx[0]?.linkedin);
				add_location(a, file$6, 30, 8, 1028);
				add_location(div0, file$6, 26, 4, 948);
				attr_dev(div1, "align", "center");
				attr_dev(div1, "class", "flex flex-col items-center justify-center");
				add_location(div1, file$6, 25, 0, 873);
			},
			l: function claim(nodes) {
				throw new Error("options.hydrate only works if the component was compiled with the `hydratable: true` option");
			},
			m: function mount(target, anchor) {
				insert_dev(target, div1, anchor);
				append_dev(div1, div0);
				append_dev(div0, h1);
				append_dev(div0, t1);
				append_dev(div0, a);
				append_dev(a, t2);
				append_dev(div1, t3);
				if (if_block) if_block.m(div1, null);
				current = true;
			},
			p: function update(ctx, [dirty]) {
				if (!current || dirty & /*cv*/ 1 && a_href_value !== (a_href_value = /*cv*/ ctx[0]?.linkedin)) {
					attr_dev(a, "href", a_href_value);
				}

				if (/*cv*/ ctx[0]) {
					if (if_block) {
						if_block.p(ctx, dirty);

						if (dirty & /*cv*/ 1) {
							transition_in(if_block, 1);
						}
					} else {
						if_block = create_if_block$2(ctx);
						if_block.c();
						transition_in(if_block, 1);
						if_block.m(div1, null);
					}
				} else if (if_block) {
					group_outros();

					transition_out(if_block, 1, 1, () => {
						if_block = null;
					});

					check_outros();
				}
			},
			i: function intro(local) {
				if (current) return;
				transition_in(if_block);
				current = true;
			},
			o: function outro(local) {
				transition_out(if_block);
				current = false;
			},
			d: function destroy(detaching) {
				if (detaching) {
					detach_dev(div1);
				}

				if (if_block) if_block.d();
			}
		};

		dispatch_dev("SvelteRegisterBlock", {
			block,
			id: create_fragment$7.name,
			type: "component",
			source: "",
			ctx
		});

		return block;
	}

	function instance$7($$self, $$props, $$invalidate) {
		let { $$slots: slots = {}, $$scope } = $$props;
		validate_slots('CV', slots, []);
		let cv;

		const keys = [
			'education',
			'experience',
			'awards and scholarships',
			'extracurricular activities'
		];

		const cvImages = [
			'/images/cv/raumfahrtgipfel.jpg',
			'/images/cv/isar_aerospace.jpg',
			'/images/cv/jugend_forscht.png'
		];

		const cvDescriptions = [
			'Bavarian Space Summit with astronauts Matthias Maurer and Alexander Gerst',
			'Panel discussion on the role of women in the space industry at Isar Aerospace with astronaut Amelie Schoenenwald and Swedish ambassador Per Thöresson',
			'Science competition Jugend forscht with Willi Weitzel and Daniel Gurdan'
		];

		onMount(async () => {
			const response = await fetch('data/cv.json');
			$$invalidate(0, cv = await response.json());
		});

		const writable_props = [];

		Object.keys($$props).forEach(key => {
			if (!~writable_props.indexOf(key) && key.slice(0, 2) !== '$$' && key !== 'slot') console.warn(`<CV> was created with unknown prop '${key}'`);
		});

		$$self.$capture_state = () => ({
			onMount,
			Gallery,
			cv,
			keys,
			cvImages,
			cvDescriptions
		});

		$$self.$inject_state = $$props => {
			if ('cv' in $$props) $$invalidate(0, cv = $$props.cv);
		};

		if ($$props && "$$inject" in $$props) {
			$$self.$inject_state($$props.$$inject);
		}

		return [cv, keys, cvImages, cvDescriptions];
	}

	class CV extends SvelteComponentDev {
		constructor(options) {
			super(options);
			init(this, options, instance$7, create_fragment$7, safe_not_equal, {});

			dispatch_dev("SvelteRegisterComponent", {
				component: this,
				tagName: "CV",
				options,
				id: create_fragment$7.name
			});
		}
	}

	/* src/components/LoadingSpinner.svelte generated by Svelte v4.2.18 */
	const file$5 = "src/components/LoadingSpinner.svelte";

	function create_fragment$6(ctx) {
		let div;

		const block = {
			c: function create() {
				div = element("div");
				attr_dev(div, "class", "spinner svelte-w6a8hf");
				add_location(div, file$5, 16, 0, 321);
			},
			l: function claim(nodes) {
				throw new Error("options.hydrate only works if the component was compiled with the `hydratable: true` option");
			},
			m: function mount(target, anchor) {
				insert_dev(target, div, anchor);
			},
			p: noop,
			i: noop,
			o: noop,
			d: function destroy(detaching) {
				if (detaching) {
					detach_dev(div);
				}
			}
		};

		dispatch_dev("SvelteRegisterBlock", {
			block,
			id: create_fragment$6.name,
			type: "component",
			source: "",
			ctx
		});

		return block;
	}

	function instance$6($$self, $$props) {
		let { $$slots: slots = {}, $$scope } = $$props;
		validate_slots('LoadingSpinner', slots, []);
		const writable_props = [];

		Object.keys($$props).forEach(key => {
			if (!~writable_props.indexOf(key) && key.slice(0, 2) !== '$$' && key !== 'slot') console.warn(`<LoadingSpinner> was created with unknown prop '${key}'`);
		});

		return [];
	}

	class LoadingSpinner extends SvelteComponentDev {
		constructor(options) {
			super(options);
			init(this, options, instance$6, create_fragment$6, safe_not_equal, {});

			dispatch_dev("SvelteRegisterComponent", {
				component: this,
				tagName: "LoadingSpinner",
				options,
				id: create_fragment$6.name
			});
		}
	}

	/* src/pages/Blog.svelte generated by Svelte v4.2.18 */
	const file$4 = "src/pages/Blog.svelte";

	function get_each_context(ctx, list, i) {
		const child_ctx = ctx.slice();
		child_ctx[2] = list[i];
		return child_ctx;
	}

	// (20:4) {:else}
	function create_else_block$1(ctx) {
		let each_1_anchor;
		let each_value = ensure_array_like_dev(/*posts*/ ctx[0]);
		let each_blocks = [];

		for (let i = 0; i < each_value.length; i += 1) {
			each_blocks[i] = create_each_block(get_each_context(ctx, each_value, i));
		}

		const block = {
			c: function create() {
				for (let i = 0; i < each_blocks.length; i += 1) {
					each_blocks[i].c();
				}

				each_1_anchor = empty();
			},
			m: function mount(target, anchor) {
				for (let i = 0; i < each_blocks.length; i += 1) {
					if (each_blocks[i]) {
						each_blocks[i].m(target, anchor);
					}
				}

				insert_dev(target, each_1_anchor, anchor);
			},
			p: function update(ctx, dirty) {
				if (dirty & /*posts, Date*/ 1) {
					each_value = ensure_array_like_dev(/*posts*/ ctx[0]);
					let i;

					for (i = 0; i < each_value.length; i += 1) {
						const child_ctx = get_each_context(ctx, each_value, i);

						if (each_blocks[i]) {
							each_blocks[i].p(child_ctx, dirty);
						} else {
							each_blocks[i] = create_each_block(child_ctx);
							each_blocks[i].c();
							each_blocks[i].m(each_1_anchor.parentNode, each_1_anchor);
						}
					}

					for (; i < each_blocks.length; i += 1) {
						each_blocks[i].d(1);
					}

					each_blocks.length = each_value.length;
				}
			},
			i: noop,
			o: noop,
			d: function destroy(detaching) {
				if (detaching) {
					detach_dev(each_1_anchor);
				}

				destroy_each(each_blocks, detaching);
			}
		};

		dispatch_dev("SvelteRegisterBlock", {
			block,
			id: create_else_block$1.name,
			type: "else",
			source: "(20:4) {:else}",
			ctx
		});

		return block;
	}

	// (18:4) {#if loading}
	function create_if_block$1(ctx) {
		let loadingspinner;
		let current;
		loadingspinner = new LoadingSpinner({ $$inline: true });

		const block = {
			c: function create() {
				create_component(loadingspinner.$$.fragment);
			},
			m: function mount(target, anchor) {
				mount_component(loadingspinner, target, anchor);
				current = true;
			},
			p: noop,
			i: function intro(local) {
				if (current) return;
				transition_in(loadingspinner.$$.fragment, local);
				current = true;
			},
			o: function outro(local) {
				transition_out(loadingspinner.$$.fragment, local);
				current = false;
			},
			d: function destroy(detaching) {
				destroy_component(loadingspinner, detaching);
			}
		};

		dispatch_dev("SvelteRegisterBlock", {
			block,
			id: create_if_block$1.name,
			type: "if",
			source: "(18:4) {#if loading}",
			ctx
		});

		return block;
	}

	// (28:14) {#if post.image}
	function create_if_block_1(ctx) {
		let img;
		let img_src_value;

		const block = {
			c: function create() {
				img = element("img");
				if (!src_url_equal(img.src, img_src_value = /*post*/ ctx[2].image)) attr_dev(img, "src", img_src_value);
				attr_dev(img, "alt", "Blog preview");
				attr_dev(img, "class", "w-24 h-24 object-cover rounded-md border border-gray-200");
				add_location(img, file$4, 28, 16, 1042);
			},
			m: function mount(target, anchor) {
				insert_dev(target, img, anchor);
			},
			p: function update(ctx, dirty) {
				if (dirty & /*posts*/ 1 && !src_url_equal(img.src, img_src_value = /*post*/ ctx[2].image)) {
					attr_dev(img, "src", img_src_value);
				}
			},
			d: function destroy(detaching) {
				if (detaching) {
					detach_dev(img);
				}
			}
		};

		dispatch_dev("SvelteRegisterBlock", {
			block,
			id: create_if_block_1.name,
			type: "if",
			source: "(28:14) {#if post.image}",
			ctx
		});

		return block;
	}

	// (21:6) {#each posts as post}
	function create_each_block(ctx) {
		let a;
		let div1;
		let div0;
		let t0;
		let span0;
		let t1_value = /*post*/ ctx[2].title + "";
		let t1;
		let t2;
		let span1;
		let t3_value = new Date(/*post*/ ctx[2].created).toLocaleDateString() + "";
		let t3;
		let t4;
		let a_href_value;
		let if_block = /*post*/ ctx[2].image && create_if_block_1(ctx);

		const block = {
			c: function create() {
				a = element("a");
				div1 = element("div");
				div0 = element("div");
				if (if_block) if_block.c();
				t0 = space();
				span0 = element("span");
				t1 = text(t1_value);
				t2 = space();
				span1 = element("span");
				t3 = text(t3_value);
				t4 = space();
				attr_dev(span0, "class", "font-semibold text-lg text-accent1");
				add_location(span0, file$4, 30, 14, 1185);
				attr_dev(div0, "class", "flex items-center gap-4 w-full");
				add_location(div0, file$4, 26, 12, 950);
				attr_dev(span1, "class", "text-sm text-gray-500");
				add_location(span1, file$4, 32, 12, 1285);
				attr_dev(div1, "class", "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2");
				add_location(div1, file$4, 25, 10, 857);
				attr_dev(a, "href", a_href_value = `#/blog/${/*post*/ ctx[2].slug}`);
				attr_dev(a, "class", "block bg-bright rounded-lg shadow hover:shadow-lg transition-shadow p-4 border border-2 border-accent1/10 hover:border-accent1");
				add_location(a, file$4, 21, 8, 650);
			},
			m: function mount(target, anchor) {
				insert_dev(target, a, anchor);
				append_dev(a, div1);
				append_dev(div1, div0);
				if (if_block) if_block.m(div0, null);
				append_dev(div0, t0);
				append_dev(div0, span0);
				append_dev(span0, t1);
				append_dev(div1, t2);
				append_dev(div1, span1);
				append_dev(span1, t3);
				append_dev(a, t4);
			},
			p: function update(ctx, dirty) {
				if (/*post*/ ctx[2].image) {
					if (if_block) {
						if_block.p(ctx, dirty);
					} else {
						if_block = create_if_block_1(ctx);
						if_block.c();
						if_block.m(div0, t0);
					}
				} else if (if_block) {
					if_block.d(1);
					if_block = null;
				}

				if (dirty & /*posts*/ 1 && t1_value !== (t1_value = /*post*/ ctx[2].title + "")) set_data_dev(t1, t1_value);
				if (dirty & /*posts*/ 1 && t3_value !== (t3_value = new Date(/*post*/ ctx[2].created).toLocaleDateString() + "")) set_data_dev(t3, t3_value);

				if (dirty & /*posts*/ 1 && a_href_value !== (a_href_value = `#/blog/${/*post*/ ctx[2].slug}`)) {
					attr_dev(a, "href", a_href_value);
				}
			},
			d: function destroy(detaching) {
				if (detaching) {
					detach_dev(a);
				}

				if (if_block) if_block.d();
			}
		};

		dispatch_dev("SvelteRegisterBlock", {
			block,
			id: create_each_block.name,
			type: "each",
			source: "(21:6) {#each posts as post}",
			ctx
		});

		return block;
	}

	function create_fragment$5(ctx) {
		let div1;
		let div0;
		let h1;
		let t1;
		let current_block_type_index;
		let if_block;
		let current;
		const if_block_creators = [create_if_block$1, create_else_block$1];
		const if_blocks = [];

		function select_block_type(ctx, dirty) {
			if (/*loading*/ ctx[1]) return 0;
			return 1;
		}

		current_block_type_index = select_block_type(ctx);
		if_block = if_blocks[current_block_type_index] = if_block_creators[current_block_type_index](ctx);

		const block = {
			c: function create() {
				div1 = element("div");
				div0 = element("div");
				h1 = element("h1");
				h1.textContent = "Blog";
				t1 = space();
				if_block.c();
				attr_dev(h1, "class", "heading heading-size-sm heading-size-md text-center mb-6");
				add_location(h1, file$4, 16, 4, 480);
				attr_dev(div0, "class", "w-full max-w-2xl flex flex-col gap-4");
				add_location(div0, file$4, 15, 2, 425);
				attr_dev(div1, "class", "flex flex-col items-center w-full px-2 sm:px-4");
				add_location(div1, file$4, 14, 0, 362);
			},
			l: function claim(nodes) {
				throw new Error("options.hydrate only works if the component was compiled with the `hydratable: true` option");
			},
			m: function mount(target, anchor) {
				insert_dev(target, div1, anchor);
				append_dev(div1, div0);
				append_dev(div0, h1);
				append_dev(div0, t1);
				if_blocks[current_block_type_index].m(div0, null);
				current = true;
			},
			p: function update(ctx, [dirty]) {
				let previous_block_index = current_block_type_index;
				current_block_type_index = select_block_type(ctx);

				if (current_block_type_index === previous_block_index) {
					if_blocks[current_block_type_index].p(ctx, dirty);
				} else {
					group_outros();

					transition_out(if_blocks[previous_block_index], 1, 1, () => {
						if_blocks[previous_block_index] = null;
					});

					check_outros();
					if_block = if_blocks[current_block_type_index];

					if (!if_block) {
						if_block = if_blocks[current_block_type_index] = if_block_creators[current_block_type_index](ctx);
						if_block.c();
					} else {
						if_block.p(ctx, dirty);
					}

					transition_in(if_block, 1);
					if_block.m(div0, null);
				}
			},
			i: function intro(local) {
				if (current) return;
				transition_in(if_block);
				current = true;
			},
			o: function outro(local) {
				transition_out(if_block);
				current = false;
			},
			d: function destroy(detaching) {
				if (detaching) {
					detach_dev(div1);
				}

				if_blocks[current_block_type_index].d();
			}
		};

		dispatch_dev("SvelteRegisterBlock", {
			block,
			id: create_fragment$5.name,
			type: "component",
			source: "",
			ctx
		});

		return block;
	}

	function instance$5($$self, $$props, $$invalidate) {
		let { $$slots: slots = {}, $$scope } = $$props;
		validate_slots('Blog', slots, []);
		let posts = [];
		let loading = true;

		onMount(async () => {
			const res = await fetch('/blog-posts/index.json');
			$$invalidate(0, posts = (await res.json()).sort((a, b) => new Date(b.created) - new Date(a.created)));
			$$invalidate(1, loading = false);
		});

		const writable_props = [];

		Object.keys($$props).forEach(key => {
			if (!~writable_props.indexOf(key) && key.slice(0, 2) !== '$$' && key !== 'slot') console.warn(`<Blog> was created with unknown prop '${key}'`);
		});

		$$self.$capture_state = () => ({ onMount, LoadingSpinner, posts, loading });

		$$self.$inject_state = $$props => {
			if ('posts' in $$props) $$invalidate(0, posts = $$props.posts);
			if ('loading' in $$props) $$invalidate(1, loading = $$props.loading);
		};

		if ($$props && "$$inject" in $$props) {
			$$self.$inject_state($$props.$$inject);
		}

		return [posts, loading];
	}

	class Blog extends SvelteComponentDev {
		constructor(options) {
			super(options);
			init(this, options, instance$5, create_fragment$5, safe_not_equal, {});

			dispatch_dev("SvelteRegisterComponent", {
				component: this,
				tagName: "Blog",
				options,
				id: create_fragment$5.name
			});
		}
	}

	/* src/pages/BlogPost.svelte generated by Svelte v4.2.18 */
	const file$3 = "src/pages/BlogPost.svelte";

	// (35:0) {:else}
	function create_else_block(ctx) {
		let div1;
		let div0;
		let h1;
		let t0;
		let t1;
		let p;
		let t2;
		let t3;
		let article;

		const block = {
			c: function create() {
				div1 = element("div");
				div0 = element("div");
				h1 = element("h1");
				t0 = text(/*title*/ ctx[1]);
				t1 = space();
				p = element("p");
				t2 = text(/*created*/ ctx[2]);
				t3 = space();
				article = element("article");
				attr_dev(h1, "class", "heading heading-size-sm heading-size-md text-center");
				add_location(h1, file$3, 37, 2, 939);
				attr_dev(p, "class", "text-gray-500 text-sm mb-2 text-center");
				add_location(p, file$3, 38, 6, 1022);
				attr_dev(article, "class", "prose w-full max-w-full");
				add_location(article, file$3, 39, 6, 1092);
				attr_dev(div0, "class", "w-full md:w-2/3 flex flex-col mb-8");
				add_location(div0, file$3, 36, 4, 888);
				attr_dev(div1, "class", "flex flex-col items-center w-full px-2 sm:px-4");
				add_location(div1, file$3, 35, 2, 823);
			},
			m: function mount(target, anchor) {
				insert_dev(target, div1, anchor);
				append_dev(div1, div0);
				append_dev(div0, h1);
				append_dev(h1, t0);
				append_dev(div0, t1);
				append_dev(div0, p);
				append_dev(p, t2);
				append_dev(div0, t3);
				append_dev(div0, article);
				article.innerHTML = /*html*/ ctx[3];
			},
			p: function update(ctx, dirty) {
				if (dirty & /*title*/ 2) set_data_dev(t0, /*title*/ ctx[1]);
				if (dirty & /*created*/ 4) set_data_dev(t2, /*created*/ ctx[2]);
				if (dirty & /*html*/ 8) article.innerHTML = /*html*/ ctx[3];		},
			i: noop,
			o: noop,
			d: function destroy(detaching) {
				if (detaching) {
					detach_dev(div1);
				}
			}
		};

		dispatch_dev("SvelteRegisterBlock", {
			block,
			id: create_else_block.name,
			type: "else",
			source: "(35:0) {:else}",
			ctx
		});

		return block;
	}

	// (33:0) {#if loading}
	function create_if_block(ctx) {
		let loadingspinner;
		let current;
		loadingspinner = new LoadingSpinner({ $$inline: true });

		const block = {
			c: function create() {
				create_component(loadingspinner.$$.fragment);
			},
			m: function mount(target, anchor) {
				mount_component(loadingspinner, target, anchor);
				current = true;
			},
			p: noop,
			i: function intro(local) {
				if (current) return;
				transition_in(loadingspinner.$$.fragment, local);
				current = true;
			},
			o: function outro(local) {
				transition_out(loadingspinner.$$.fragment, local);
				current = false;
			},
			d: function destroy(detaching) {
				destroy_component(loadingspinner, detaching);
			}
		};

		dispatch_dev("SvelteRegisterBlock", {
			block,
			id: create_if_block.name,
			type: "if",
			source: "(33:0) {#if loading}",
			ctx
		});

		return block;
	}

	function create_fragment$4(ctx) {
		let current_block_type_index;
		let if_block;
		let if_block_anchor;
		let current;
		const if_block_creators = [create_if_block, create_else_block];
		const if_blocks = [];

		function select_block_type(ctx, dirty) {
			if (/*loading*/ ctx[0]) return 0;
			return 1;
		}

		current_block_type_index = select_block_type(ctx);
		if_block = if_blocks[current_block_type_index] = if_block_creators[current_block_type_index](ctx);

		const block = {
			c: function create() {
				if_block.c();
				if_block_anchor = empty();
			},
			l: function claim(nodes) {
				throw new Error("options.hydrate only works if the component was compiled with the `hydratable: true` option");
			},
			m: function mount(target, anchor) {
				if_blocks[current_block_type_index].m(target, anchor);
				insert_dev(target, if_block_anchor, anchor);
				current = true;
			},
			p: function update(ctx, [dirty]) {
				let previous_block_index = current_block_type_index;
				current_block_type_index = select_block_type(ctx);

				if (current_block_type_index === previous_block_index) {
					if_blocks[current_block_type_index].p(ctx, dirty);
				} else {
					group_outros();

					transition_out(if_blocks[previous_block_index], 1, 1, () => {
						if_blocks[previous_block_index] = null;
					});

					check_outros();
					if_block = if_blocks[current_block_type_index];

					if (!if_block) {
						if_block = if_blocks[current_block_type_index] = if_block_creators[current_block_type_index](ctx);
						if_block.c();
					} else {
						if_block.p(ctx, dirty);
					}

					transition_in(if_block, 1);
					if_block.m(if_block_anchor.parentNode, if_block_anchor);
				}
			},
			i: function intro(local) {
				if (current) return;
				transition_in(if_block);
				current = true;
			},
			o: function outro(local) {
				transition_out(if_block);
				current = false;
			},
			d: function destroy(detaching) {
				if (detaching) {
					detach_dev(if_block_anchor);
				}

				if_blocks[current_block_type_index].d(detaching);
			}
		};

		dispatch_dev("SvelteRegisterBlock", {
			block,
			id: create_fragment$4.name,
			type: "component",
			source: "",
			ctx
		});

		return block;
	}

	function instance$4($$self, $$props, $$invalidate) {
		let { $$slots: slots = {}, $$scope } = $$props;
		validate_slots('BlogPost', slots, []);
		let { params } = $$props;
		let loading = true;
		let title = "";
		let created = "";
		let html = "";

		onMount(async () => {
			const indexRes = await fetch('/blog-posts/index.json');
			const posts = await indexRes.json();
			const postMeta = posts.find(p => p.slug === params.post);

			if (postMeta) {
				$$invalidate(2, created = postMeta.created);
				$$invalidate(1, title = postMeta.title);
			} else {
				$$invalidate(1, title = "Post not found");
				$$invalidate(2, created = "");
			}

			const res = await fetch(`/blog-posts/${params.post}/blogpost.md`);
			const md = await res.text();
			$$invalidate(3, html = marked(md));
			$$invalidate(0, loading = false);
		});

		$$self.$$.on_mount.push(function () {
			if (params === undefined && !('params' in $$props || $$self.$$.bound[$$self.$$.props['params']])) {
				console.warn("<BlogPost> was created without expected prop 'params'");
			}
		});

		const writable_props = ['params'];

		Object.keys($$props).forEach(key => {
			if (!~writable_props.indexOf(key) && key.slice(0, 2) !== '$$' && key !== 'slot') console.warn(`<BlogPost> was created with unknown prop '${key}'`);
		});

		$$self.$$set = $$props => {
			if ('params' in $$props) $$invalidate(4, params = $$props.params);
		};

		$$self.$capture_state = () => ({
			onMount,
			marked,
			LoadingSpinner,
			params,
			loading,
			title,
			created,
			html
		});

		$$self.$inject_state = $$props => {
			if ('params' in $$props) $$invalidate(4, params = $$props.params);
			if ('loading' in $$props) $$invalidate(0, loading = $$props.loading);
			if ('title' in $$props) $$invalidate(1, title = $$props.title);
			if ('created' in $$props) $$invalidate(2, created = $$props.created);
			if ('html' in $$props) $$invalidate(3, html = $$props.html);
		};

		if ($$props && "$$inject" in $$props) {
			$$self.$inject_state($$props.$$inject);
		}

		return [loading, title, created, html, params];
	}

	class BlogPost extends SvelteComponentDev {
		constructor(options) {
			super(options);
			init(this, options, instance$4, create_fragment$4, safe_not_equal, { params: 4 });

			dispatch_dev("SvelteRegisterComponent", {
				component: this,
				tagName: "BlogPost",
				options,
				id: create_fragment$4.name
			});
		}

		get params() {
			throw new Error("<BlogPost>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
		}

		set params(value) {
			throw new Error("<BlogPost>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
		}
	}

	const routes = {
	    '/': Home,
	    '/cv': CV,
	    '/blog': Blog,
	    '/blog/:post': BlogPost,
	    '/:slug': MarkdownPage,
	};

	/* src/TailwindCss.svelte generated by Svelte v4.2.18 */

	function create_fragment$3(ctx) {
		const block = {
			c: noop,
			l: function claim(nodes) {
				throw new Error("options.hydrate only works if the component was compiled with the `hydratable: true` option");
			},
			m: noop,
			p: noop,
			i: noop,
			o: noop,
			d: noop
		};

		dispatch_dev("SvelteRegisterBlock", {
			block,
			id: create_fragment$3.name,
			type: "component",
			source: "",
			ctx
		});

		return block;
	}

	function instance$3($$self, $$props) {
		let { $$slots: slots = {}, $$scope } = $$props;
		validate_slots('TailwindCss', slots, []);
		const writable_props = [];

		Object.keys($$props).forEach(key => {
			if (!~writable_props.indexOf(key) && key.slice(0, 2) !== '$$' && key !== 'slot') console.warn(`<TailwindCss> was created with unknown prop '${key}'`);
		});

		return [];
	}

	class TailwindCss extends SvelteComponentDev {
		constructor(options) {
			super(options);
			init(this, options, instance$3, create_fragment$3, safe_not_equal, {});

			dispatch_dev("SvelteRegisterComponent", {
				component: this,
				tagName: "TailwindCss",
				options,
				id: create_fragment$3.name
			});
		}
	}

	/* src/components/Header.svelte generated by Svelte v4.2.18 */
	const file$2 = "src/components/Header.svelte";

	function create_fragment$2(ctx) {
		let header;
		let button;
		let span0;
		let t0;
		let span1;
		let t1;
		let span2;
		let button_aria_label_value;
		let t2;
		let a;
		let t4;
		let p;
		let mounted;
		let dispose;

		const block = {
			c: function create() {
				header = element("header");
				button = element("button");
				span0 = element("span");
				t0 = space();
				span1 = element("span");
				t1 = space();
				span2 = element("span");
				t2 = space();
				a = element("a");
				a.textContent = "Lena Kahle";
				t4 = space();
				p = element("p");
				p.textContent = "Welcome to my portfolio!";
				add_location(span0, file$2, 12, 8, 343);
				add_location(span1, file$2, 13, 8, 365);
				add_location(span2, file$2, 14, 8, 387);
				attr_dev(button, "class", "sidebar-toggle");

				attr_dev(button, "aria-label", button_aria_label_value = /*sidebarOpen*/ ctx[0]
				? 'Collapse navigation'
				: 'Expand navigation');

				attr_dev(button, "aria-expanded", /*sidebarOpen*/ ctx[0]);
				toggle_class(button, "active", /*sidebarOpen*/ ctx[0]);
				add_location(button, file$2, 5, 4, 88);
				attr_dev(a, "class", "site-name");
				attr_dev(a, "href", "/#/");
				add_location(a, file$2, 17, 4, 420);
				attr_dev(p, "class", "site-tagline");
				add_location(p, file$2, 18, 4, 471);
				attr_dev(header, "class", "site-header");
				add_location(header, file$2, 4, 0, 55);
			},
			l: function claim(nodes) {
				throw new Error("options.hydrate only works if the component was compiled with the `hydratable: true` option");
			},
			m: function mount(target, anchor) {
				insert_dev(target, header, anchor);
				append_dev(header, button);
				append_dev(button, span0);
				append_dev(button, t0);
				append_dev(button, span1);
				append_dev(button, t1);
				append_dev(button, span2);
				append_dev(header, t2);
				append_dev(header, a);
				append_dev(header, t4);
				append_dev(header, p);

				if (!mounted) {
					dispose = listen_dev(button, "click", /*click_handler*/ ctx[1], false, false, false, false);
					mounted = true;
				}
			},
			p: function update(ctx, [dirty]) {
				if (dirty & /*sidebarOpen*/ 1 && button_aria_label_value !== (button_aria_label_value = /*sidebarOpen*/ ctx[0]
				? 'Collapse navigation'
				: 'Expand navigation')) {
					attr_dev(button, "aria-label", button_aria_label_value);
				}

				if (dirty & /*sidebarOpen*/ 1) {
					attr_dev(button, "aria-expanded", /*sidebarOpen*/ ctx[0]);
				}

				if (dirty & /*sidebarOpen*/ 1) {
					toggle_class(button, "active", /*sidebarOpen*/ ctx[0]);
				}
			},
			i: noop,
			o: noop,
			d: function destroy(detaching) {
				if (detaching) {
					detach_dev(header);
				}

				mounted = false;
				dispose();
			}
		};

		dispatch_dev("SvelteRegisterBlock", {
			block,
			id: create_fragment$2.name,
			type: "component",
			source: "",
			ctx
		});

		return block;
	}

	function instance$2($$self, $$props, $$invalidate) {
		let { $$slots: slots = {}, $$scope } = $$props;
		validate_slots('Header', slots, []);
		let { sidebarOpen = true } = $$props;
		const writable_props = ['sidebarOpen'];

		Object.keys($$props).forEach(key => {
			if (!~writable_props.indexOf(key) && key.slice(0, 2) !== '$$' && key !== 'slot') console.warn(`<Header> was created with unknown prop '${key}'`);
		});

		const click_handler = () => $$invalidate(0, sidebarOpen = !sidebarOpen);

		$$self.$$set = $$props => {
			if ('sidebarOpen' in $$props) $$invalidate(0, sidebarOpen = $$props.sidebarOpen);
		};

		$$self.$capture_state = () => ({ sidebarOpen });

		$$self.$inject_state = $$props => {
			if ('sidebarOpen' in $$props) $$invalidate(0, sidebarOpen = $$props.sidebarOpen);
		};

		if ($$props && "$$inject" in $$props) {
			$$self.$inject_state($$props.$$inject);
		}

		return [sidebarOpen, click_handler];
	}

	class Header extends SvelteComponentDev {
		constructor(options) {
			super(options);
			init(this, options, instance$2, create_fragment$2, safe_not_equal, { sidebarOpen: 0 });

			dispatch_dev("SvelteRegisterComponent", {
				component: this,
				tagName: "Header",
				options,
				id: create_fragment$2.name
			});
		}

		get sidebarOpen() {
			throw new Error("<Header>: Props cannot be read directly from the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
		}

		set sidebarOpen(value) {
			throw new Error("<Header>: Props cannot be set directly on the component instance unless compiling with 'accessors: true' or '<svelte:options accessors/>'");
		}
	}

	/* src/components/Sidebar.svelte generated by Svelte v4.2.18 */
	const file$1 = "src/components/Sidebar.svelte";

	function create_fragment$1(ctx) {
		let aside;
		let h20;
		let t1;
		let nav0;
		let a0;
		let t3;
		let a1;
		let t5;
		let a2;
		let t7;
		let a3;
		let t9;
		let a4;
		let t11;
		let a5;
		let t13;
		let div;
		let h21;
		let t15;
		let nav1;
		let a6;
		let t17;
		let a7;

		const block = {
			c: function create() {
				aside = element("aside");
				h20 = element("h2");
				h20.textContent = "I like to be a...";
				t1 = space();
				nav0 = element("nav");
				a0 = element("a");
				a0.textContent = "computer science and archaeology student";
				t3 = space();
				a1 = element("a");
				a1.textContent = "reader";
				t5 = space();
				a2 = element("a");
				a2.textContent = "oil painter (& printmaker)";
				t7 = space();
				a3 = element("a");
				a3.textContent = "sewist (& weaver & leatherworker & knitter)";
				t9 = space();
				a4 = element("a");
				a4.textContent = "magazine editor (& writer & illustrator & recipe tester)";
				t11 = space();
				a5 = element("a");
				a5.textContent = "artificer (occasional crafts)";
				t13 = space();
				div = element("div");
				h21 = element("h2");
				h21.textContent = "other";
				t15 = space();
				nav1 = element("nav");
				a6 = element("a");
				a6.textContent = "cv";
				t17 = space();
				a7 = element("a");
				a7.textContent = "blog";
				add_location(h20, file$1, 1, 4, 33);
				attr_dev(a0, "href", "/#/computer-science-archaeology");
				add_location(a0, file$1, 3, 8, 107);
				attr_dev(a1, "href", "/#/reader");
				add_location(a1, file$1, 4, 8, 202);
				attr_dev(a2, "href", "/#/oil-painter-printmaker");
				add_location(a2, file$1, 5, 8, 241);
				attr_dev(a3, "href", "/#/sewist");
				add_location(a3, file$1, 6, 8, 320);
				attr_dev(a4, "href", "/#/magazine-editor");
				add_location(a4, file$1, 7, 8, 408);
				attr_dev(a5, "href", "/#/artificer");
				add_location(a5, file$1, 8, 8, 518);
				attr_dev(nav0, "aria-label", "Portfolio pages");
				add_location(nav0, file$1, 2, 4, 64);
				add_location(h21, file$1, 12, 8, 627);
				attr_dev(a6, "href", "/#/cv");
				add_location(a6, file$1, 14, 12, 693);
				attr_dev(a7, "href", "/#/blog");
				add_location(a7, file$1, 15, 12, 728);
				attr_dev(nav1, "aria-label", "Other pages");
				add_location(nav1, file$1, 13, 8, 650);
				attr_dev(div, "class", "sidebar-other");
				add_location(div, file$1, 11, 4, 591);
				attr_dev(aside, "class", "site-sidebar");
				add_location(aside, file$1, 0, 0, 0);
			},
			l: function claim(nodes) {
				throw new Error("options.hydrate only works if the component was compiled with the `hydratable: true` option");
			},
			m: function mount(target, anchor) {
				insert_dev(target, aside, anchor);
				append_dev(aside, h20);
				append_dev(aside, t1);
				append_dev(aside, nav0);
				append_dev(nav0, a0);
				append_dev(nav0, t3);
				append_dev(nav0, a1);
				append_dev(nav0, t5);
				append_dev(nav0, a2);
				append_dev(nav0, t7);
				append_dev(nav0, a3);
				append_dev(nav0, t9);
				append_dev(nav0, a4);
				append_dev(nav0, t11);
				append_dev(nav0, a5);
				append_dev(aside, t13);
				append_dev(aside, div);
				append_dev(div, h21);
				append_dev(div, t15);
				append_dev(div, nav1);
				append_dev(nav1, a6);
				append_dev(nav1, t17);
				append_dev(nav1, a7);
			},
			p: noop,
			i: noop,
			o: noop,
			d: function destroy(detaching) {
				if (detaching) {
					detach_dev(aside);
				}
			}
		};

		dispatch_dev("SvelteRegisterBlock", {
			block,
			id: create_fragment$1.name,
			type: "component",
			source: "",
			ctx
		});

		return block;
	}

	function instance$1($$self, $$props) {
		let { $$slots: slots = {}, $$scope } = $$props;
		validate_slots('Sidebar', slots, []);
		const writable_props = [];

		Object.keys($$props).forEach(key => {
			if (!~writable_props.indexOf(key) && key.slice(0, 2) !== '$$' && key !== 'slot') console.warn(`<Sidebar> was created with unknown prop '${key}'`);
		});

		return [];
	}

	class Sidebar extends SvelteComponentDev {
		constructor(options) {
			super(options);
			init(this, options, instance$1, create_fragment$1, safe_not_equal, {});

			dispatch_dev("SvelteRegisterComponent", {
				component: this,
				tagName: "Sidebar",
				options,
				id: create_fragment$1.name
			});
		}
	}

	/* src/App.svelte generated by Svelte v4.2.18 */
	const file = "src/App.svelte";

	function create_fragment(ctx) {
		let div1;
		let header;
		let updating_sidebarOpen;
		let t0;
		let div0;
		let sidebar;
		let t1;
		let main;
		let router;
		let t2;
		let tailwindcss;
		let current;

		function header_sidebarOpen_binding(value) {
			/*header_sidebarOpen_binding*/ ctx[1](value);
		}

		let header_props = {};

		if (/*sidebarOpen*/ ctx[0] !== void 0) {
			header_props.sidebarOpen = /*sidebarOpen*/ ctx[0];
		}

		header = new Header({ props: header_props, $$inline: true });
		binding_callbacks.push(() => bind(header, 'sidebarOpen', header_sidebarOpen_binding));
		sidebar = new Sidebar({ $$inline: true });
		router = new Router({ props: { routes }, $$inline: true });
		tailwindcss = new TailwindCss({ $$inline: true });

		const block = {
			c: function create() {
				div1 = element("div");
				create_component(header.$$.fragment);
				t0 = space();
				div0 = element("div");
				create_component(sidebar.$$.fragment);
				t1 = space();
				main = element("main");
				create_component(router.$$.fragment);
				t2 = space();
				create_component(tailwindcss.$$.fragment);
				attr_dev(main, "class", "page-area");
				add_location(main, file, 16, 8, 468);
				attr_dev(div0, "class", "site-body");
				toggle_class(div0, "sidebar-collapsed", !/*sidebarOpen*/ ctx[0]);
				add_location(div0, file, 14, 4, 377);
				attr_dev(div1, "class", "site-shell");
				add_location(div1, file, 11, 0, 315);
			},
			l: function claim(nodes) {
				throw new Error("options.hydrate only works if the component was compiled with the `hydratable: true` option");
			},
			m: function mount(target, anchor) {
				insert_dev(target, div1, anchor);
				mount_component(header, div1, null);
				append_dev(div1, t0);
				append_dev(div1, div0);
				mount_component(sidebar, div0, null);
				append_dev(div0, t1);
				append_dev(div0, main);
				mount_component(router, main, null);
				insert_dev(target, t2, anchor);
				mount_component(tailwindcss, target, anchor);
				current = true;
			},
			p: function update(ctx, [dirty]) {
				const header_changes = {};

				if (!updating_sidebarOpen && dirty & /*sidebarOpen*/ 1) {
					updating_sidebarOpen = true;
					header_changes.sidebarOpen = /*sidebarOpen*/ ctx[0];
					add_flush_callback(() => updating_sidebarOpen = false);
				}

				header.$set(header_changes);

				if (!current || dirty & /*sidebarOpen*/ 1) {
					toggle_class(div0, "sidebar-collapsed", !/*sidebarOpen*/ ctx[0]);
				}
			},
			i: function intro(local) {
				if (current) return;
				transition_in(header.$$.fragment, local);
				transition_in(sidebar.$$.fragment, local);
				transition_in(router.$$.fragment, local);
				transition_in(tailwindcss.$$.fragment, local);
				current = true;
			},
			o: function outro(local) {
				transition_out(header.$$.fragment, local);
				transition_out(sidebar.$$.fragment, local);
				transition_out(router.$$.fragment, local);
				transition_out(tailwindcss.$$.fragment, local);
				current = false;
			},
			d: function destroy(detaching) {
				if (detaching) {
					detach_dev(div1);
					detach_dev(t2);
				}

				destroy_component(header);
				destroy_component(sidebar);
				destroy_component(router);
				destroy_component(tailwindcss, detaching);
			}
		};

		dispatch_dev("SvelteRegisterBlock", {
			block,
			id: create_fragment.name,
			type: "component",
			source: "",
			ctx
		});

		return block;
	}

	function instance($$self, $$props, $$invalidate) {
		let { $$slots: slots = {}, $$scope } = $$props;
		validate_slots('App', slots, []);
		let sidebarOpen = true;
		const writable_props = [];

		Object.keys($$props).forEach(key => {
			if (!~writable_props.indexOf(key) && key.slice(0, 2) !== '$$' && key !== 'slot') console.warn(`<App> was created with unknown prop '${key}'`);
		});

		function header_sidebarOpen_binding(value) {
			sidebarOpen = value;
			$$invalidate(0, sidebarOpen);
		}

		$$self.$capture_state = () => ({
			Router,
			routes,
			TailwindCss,
			Header,
			Sidebar,
			sidebarOpen
		});

		$$self.$inject_state = $$props => {
			if ('sidebarOpen' in $$props) $$invalidate(0, sidebarOpen = $$props.sidebarOpen);
		};

		if ($$props && "$$inject" in $$props) {
			$$self.$inject_state($$props.$$inject);
		}

		return [sidebarOpen, header_sidebarOpen_binding];
	}

	class App extends SvelteComponentDev {
		constructor(options) {
			super(options);
			init(this, options, instance, create_fragment, safe_not_equal, {});

			dispatch_dev("SvelteRegisterComponent", {
				component: this,
				tagName: "App",
				options,
				id: create_fragment.name
			});
		}
	}

	const app = new App({
		target: document.body,
	});

	return app;

})();
//# sourceMappingURL=bundle.js.map
