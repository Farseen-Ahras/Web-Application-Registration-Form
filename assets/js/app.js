$(function () {
  const $form = $("#registration-form");
  const $formSection = $("#form-section");
  const $resultSection = $("#result-section");
  const $formAlert = $("#form-alert");
  const $submitBtn = $("#submit-btn");
  const $btnText = $submitBtn.find(".btn-text");
  const $btnSpinner = $submitBtn.find(".btn-spinner");
  const $statement = $("#statement");
  const $charCount = $("#char-count");

  // Update character counter for Statement of Purpose
  function updateCharCounter() {
    const len = $statement.val().length;
    $charCount.text(len + " / 500");
  }

  $statement.on("input", updateCharCounter);

  // Update sidebar checklist completion dots
  function updateSidebarProgress() {
    const personalDone =
      $.trim($("#full_name").val()) !== "" &&
      $.trim($("#dob").val()) !== "" &&
      $.trim($("#email").val()) !== "" &&
      $.trim($("#phone").val()) !== "" &&
      $('input[name="gender"]:checked').length > 0 &&
      $.trim($("#nationality").val()) !== "";

    const addressDone =
      $.trim($("#street_address").val()) !== "" &&
      $.trim($("#city").val()) !== "" &&
      $.trim($("#state").val()) !== "" &&
      $.trim($("#postal_code").val()) !== "" &&
      $.trim($("#country").val()) !== "";

    const academicDone =
      $.trim($("#program").val()) !== "" &&
      $.trim($("#intake").val()) !== "" &&
      $.trim($("#qualification").val()) !== "" &&
      $.trim($("#gpa").val()) !== "" &&
      $('input[name="interests[]"]:checked').length > 0 &&
      $.trim($statement.val()).length >= 30;

    const declarationDone = $("#declaration").is(":checked");

    $('.step-item[data-step="personal"]').toggleClass("is-complete", personalDone);
    $('.step-item[data-step="address"]').toggleClass("is-complete", addressDone);
    $('.step-item[data-step="academic"]').toggleClass("is-complete", academicDone);
    $('.step-item[data-step="declaration"]').toggleClass("is-complete", declarationDone);
  }

  // Helper to show/clear field error
  function setFieldError(name, message) {
    const $error = $('.error-msg[data-for="' + name + '"]');
    const $input = $('[name="' + name + '"]');

    if (message) {
      $error.text(message);
      $input.removeClass("is-valid").addClass("is-invalid");
    } else {
      $error.text("");
      $input.removeClass("is-invalid").addClass("is-valid");
    }
  }

  function clearAllErrors() {
    $(".error-msg").text("");
    $form.find("input, select, textarea").removeClass("is-invalid is-valid");
    $formAlert.prop("hidden", true).text("");
  }

  // Client-side validation
  function validateForm() {
    let isValid = true;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^[+\d][\d\s().-]{6,20}$/;

    const requiredTextFields = [
      { name: "full_name", label: "Full Name", min: 2 },
      { name: "dob", label: "Date of Birth" },
      { name: "nationality", label: "Nationality", min: 2 },
      { name: "street_address", label: "Street Address", min: 4 },
      { name: "city", label: "City", min: 2 },
      { name: "state", label: "State / Province", min: 2 },
      { name: "postal_code", label: "Postal / ZIP Code", min: 3 },
      { name: "country", label: "Country" },
      { name: "program", label: "Program" },
      { name: "intake", label: "Preferred Intake" },
      { name: "qualification", label: "Highest Qualification" },
      { name: "gpa", label: "CGPA / Percentage" }
    ];

    requiredTextFields.forEach(function (field) {
      const val = $.trim($('[name="' + field.name + '"]').val() || "");
      if (!val) {
        setFieldError(field.name, field.label + " is required.");
        isValid = false;
      } else if (field.min && val.length < field.min) {
        setFieldError(field.name, field.label + " must be at least " + field.min + " characters.");
        isValid = false;
      } else {
        setFieldError(field.name, "");
      }
    });

    // Email validation
    const emailVal = $.trim($("#email").val());
    if (!emailVal) {
      setFieldError("email", "Email Address is required.");
      isValid = false;
    } else if (!emailRegex.test(emailVal)) {
      setFieldError("email", "Please enter a valid email address.");
      isValid = false;
    } else {
      setFieldError("email", "");
    }

    // Phone validation
    const phoneVal = $.trim($("#phone").val());
    if (!phoneVal) {
      setFieldError("phone", "Phone Number is required.");
      isValid = false;
    } else if (!phoneRegex.test(phoneVal)) {
      setFieldError("phone", "Please enter a valid phone number.");
      isValid = false;
    } else {
      setFieldError("phone", "");
    }

    // Gender radio group
    if ($('input[name="gender"]:checked').length === 0) {
      $('.error-msg[data-for="gender"]').text("Please select a gender option.");
      isValid = false;
    } else {
      $('.error-msg[data-for="gender"]').text("");
    }

    // Interests checkbox group
    if ($('input[name="interests[]"]:checked').length === 0) {
      $('.error-msg[data-for="interests"]').text("Select at least one area of interest.");
      isValid = false;
    } else {
      $('.error-msg[data-for="interests"]').text("");
    }

    // Statement of purpose
    const statementVal = $.trim($statement.val());
    if (!statementVal) {
      setFieldError("statement", "Statement of Purpose is required.");
      isValid = false;
    } else if (statementVal.length < 30) {
      setFieldError("statement", "Please write at least 30 characters.");
      isValid = false;
    } else {
      setFieldError("statement", "");
    }

    // Declaration checkbox
    if (!$("#declaration").is(":checked")) {
      $('.error-msg[data-for="declaration"]').text("You must certify your application details before submitting.");
      isValid = false;
    } else {
      $('.error-msg[data-for="declaration"]').text("");
    }

    return isValid;
  }

  // Live validation cleanup on input change
  $form.on("input change", "input, select, textarea", function () {
    updateSidebarProgress();
    const name = $(this).attr("name");
    if (name === "interests[]") {
      if ($('input[name="interests[]"]:checked').length > 0) {
        $('.error-msg[data-for="interests"]').text("");
      }
      return;
    }
    if (name === "gender") {
      $('.error-msg[data-for="gender"]').text("");
      return;
    }
    if (name === "declaration") {
      if ($(this).is(":checked")) {
        $('.error-msg[data-for="declaration"]').text("");
      }
      return;
    }
    if (name) {
      const $err = $('.error-msg[data-for="' + name + '"]');
      if ($err.text()) {
        $err.text("");
        $(this).removeClass("is-invalid");
      }
    }
  });

  // Fill sample data for quick testing
  $("#fill-sample-btn").on("click", function () {
    clearAllErrors();
    $("#full_name").val("Aarav Shetty");
    $("#dob").val("2005-05-14");
    $("#email").val("aarav.shetty@example.com");
    $("#phone").val("+91 98450 12345");
    $('input[name="gender"][value="Male"]').prop("checked", true);
    $("#nationality").val("Indian");
    $("#street_address").val("14 MG Road, Hampankatta");
    $("#city").val("Mangaluru");
    $("#state").val("Karnataka");
    $("#postal_code").val("575001");
    $("#country").val("India");
    $("#program").val("B.E. Computer Science & Engineering");
    $("#intake").val("Fall 2026 (September)");
    $("#qualification").val("High School Diploma");
    $("#gpa").val("92%");
    $('input[name="interests[]"]').prop("checked", false);
    $('input[name="interests[]"][value="Web & Mobile Development"]').prop("checked", true);
    $('input[name="interests[]"][value="Artificial Intelligence & ML"]').prop("checked", true);
    $statement.val(
      "I am passionate about software engineering and artificial intelligence, and I look forward to building real-world projects at P A College Of Engineering."
    );
    $("#declaration").prop("checked", true);
    updateCharCounter();
    updateSidebarProgress();
  });

  // Render formatted registration confirmation
  function renderConfirmation(data) {
    $("#res-ref-id").text(data.reference_id);
    $("#res-submitted-at").text(data.submitted_at);
    $("#res-applicant-heading").text(data.full_name);

    $("#res-full-name").text(data.full_name);
    $("#res-dob").text(data.dob_formatted || data.dob);
    $("#res-gender").text(data.gender);
    $("#res-nationality").text(data.nationality);
    $("#res-email").text(data.email);
    $("#res-phone").text(data.phone);

    $("#res-street").text(data.street_address);
    $("#res-city").text(data.city);
    $("#res-state").text(data.state);
    $("#res-postal").text(data.postal_code);
    $("#res-country").text(data.country);

    $("#res-program").text(data.program);
    $("#res-intake").text(data.intake);
    $("#res-qualification").text(data.qualification);
    $("#res-gpa").text(data.gpa);
    $("#res-statement").text(data.statement);

    const $tags = $("#res-interests").empty();
    (data.interests || []).forEach(function (item) {
      $tags.append($("<span>", { class: "tag", text: item }));
    });

    $formSection.prop("hidden", true);
    $resultSection.prop("hidden", false);
    $("html, body").animate({ scrollTop: 0 }, 250);
  }

  // Handle form submission via jQuery AJAX to PHP
  $form.on("submit", function (e) {
    e.preventDefault();
    $formAlert.prop("hidden", true).text("");

    if (!validateForm()) {
      $formAlert
        .text("Please review the highlighted fields and fix the errors before submitting.")
        .prop("hidden", false);
      const $firstInvalid = $form.find(".is-invalid").first();
      if ($firstInvalid.length) {
        $firstInvalid.focus();
      }
      return;
    }

    $submitBtn.prop("disabled", true);
    $btnText.text("Submitting...");
    $btnSpinner.prop("hidden", false);

    $.ajax({
      url: $form.attr("action"),
      method: "POST",
      data: $form.serialize(),
      dataType: "json",
      headers: {
        "X-Requested-With": "XMLHttpRequest"
      }
    })
      .done(function (response) {
        if (response && response.success && response.data) {
          renderConfirmation(response.data);
        } else {
          const msg = (response && response.message) || "Submission failed. Please check your entries.";
          $formAlert.text(msg).prop("hidden", false);
          if (response && response.errors) {
            $.each(response.errors, function (field, errMsg) {
              setFieldError(field, errMsg);
            });
          }
        }
      })
      .fail(function (xhr) {
        let msg = "Unable to submit your application right now. Please try again.";
        if (xhr.responseJSON && xhr.responseJSON.message) {
          msg = xhr.responseJSON.message;
          if (xhr.responseJSON.errors) {
            $.each(xhr.responseJSON.errors, function (field, errMsg) {
              setFieldError(field, errMsg);
            });
          }
        }
        $formAlert.text(msg).prop("hidden", false);
      })
      .always(function () {
        $submitBtn.prop("disabled", false);
        $btnText.text("Submit Application");
        $btnSpinner.prop("hidden", true);
      });
  });

  // Reset form
  $("#reset-btn").on("click", function () {
    setTimeout(function () {
      clearAllErrors();
      updateCharCounter();
      updateSidebarProgress();
    }, 0);
  });

  // Print receipt
  $("#print-btn").on("click", function () {
    window.print();
  });

  // Start a new application
  $("#new-app-btn").on("click", function () {
    $form[0].reset();
    clearAllErrors();
    updateCharCounter();
    updateSidebarProgress();
    $resultSection.prop("hidden", true);
    $formSection.prop("hidden", false);
    $("html, body").animate({ scrollTop: 0 }, 250);
  });
});
