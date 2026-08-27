const React = require('react');
const { createElement } = React;

function mockComponent(moduleName, instanceMethods, isESModule) {
  const RealComponent = isESModule
    ? jest.requireActual(moduleName).default
    : jest.requireActual(moduleName);

  const SuperClass =
    typeof RealComponent === 'function' &&
    RealComponent.prototype != null &&
    RealComponent.prototype.constructor instanceof React.Component
      ? RealComponent
      : React.Component;

  const name =
    RealComponent.displayName ??
    RealComponent.name ??
    (RealComponent.render == null
      ? 'Unknown'
      : RealComponent.render.displayName ?? RealComponent.render.name);

  const nameWithoutPrefix = String(name).replace(/^(RCT|RK)/, '');

  const Component = class extends SuperClass {
    render() {
      const props = { ...(RealComponent.defaultProps || {}) };

      if (this.props) {
        Object.keys(this.props).forEach((prop) => {
          if (this.props[prop] !== undefined) {
            props[prop] = this.props[prop];
          }
        });
      }

      return createElement(nameWithoutPrefix, props, this.props.children);
    }
  };

  Object.defineProperty(Component, 'name', {
    value: name,
    writable: false,
    enumerable: false,
    configurable: true,
  });

  Component.displayName = nameWithoutPrefix;

  Object.keys(RealComponent).forEach((classStatic) => {
    Component[classStatic] = RealComponent[classStatic];
  });

  if (instanceMethods != null) {
    Object.assign(Component.prototype, instanceMethods);
  }

  return Component;
}

module.exports = mockComponent;
module.exports.default = mockComponent;
