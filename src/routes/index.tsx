import React from "react";
import { Routes as Switch, Route } from "react-router";

import Dashboard from "../pages/Dashboard";
import Repository from "../pages/Repository";

const Routes: React.FC = () => (
  <Switch>
    <Route path="/" element={<Dashboard />} />
    <Route path="/repository/*" element={<Repository />} />
  </Switch>
);

export default Routes;
