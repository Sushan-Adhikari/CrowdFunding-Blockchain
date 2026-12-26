// SPDX-License-Identifier: MIT
pragma solidity 0.8.30;

import {CrowdChain} from "./CrowdChain.sol";

/// Test only: a backer that calls refund() again while it is being refunded.
contract ReentrantBacker {
    CrowdChain private immutable target;
    uint256 private id;
    uint256 public attempts;

    constructor(CrowdChain t) { target = t; }

    function pledge(uint256 id_) external payable {
        id = id_;
        target.pledge{value: msg.value}(id_);
    }

    function attack() external { target.refund(id); }

    receive() external payable {
        ++attempts;
        try target.refund(id) {} catch {}
    }
}
